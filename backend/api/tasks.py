
import json
import threading
from datetime import date

from fastapi import APIRouter, HTTPException, BackgroundTasks
from pydantic import BaseModel, Field

from orchestration.coordinator import (
    coordinator,
    MissionCancelled
)

from database.db import (
    initialize_database,
    create_task_record,
    update_task_progress,
    complete_task,
    fail_task,
    get_connection
)


router = APIRouter(
    prefix="/api",
    tags=["Mission Control Tasks"]
)

initialize_database()

# Tracks cancellation signals for currently running missions.
mission_events = {}
mission_events_lock = threading.Lock()


class TaskRequest(BaseModel):
    task: str = Field(
        ...,
        min_length=5,
        max_length=2000,
        description="Task to be completed by Mission Control"
    )

    priority: str = Field(
        default="Medium",
        description="Mission priority"
    )

    deadline: date | None = Field(
        default=None,
        description="Mission deadline"
    )


def register_mission_event(task_id):
    event = threading.Event()

    with mission_events_lock:
        mission_events[task_id] = event

    return event


def remove_mission_event(task_id):
    with mission_events_lock:
        mission_events.pop(task_id, None)


def get_mission_event(task_id):
    with mission_events_lock:
        return mission_events.get(task_id)


def mark_mission_cancelled(task_id):
    connection = get_connection()

    try:
        cursor = connection.cursor()

        cursor.execute("""
            UPDATE tasks
            SET status = ?,
                progress_json = ?
            WHERE id = ?
                AND status = 'running'
        """, (
            "cancelled",
            json.dumps({
                "current_agent": "Cancelled",
                "completed_agents": [],
                "total_agents": 4,
                "progress_percent": 0
            }),
            task_id
        ))

        connection.commit()

    finally:
        connection.close()


# Execute a mission in the background
def run_mission_in_background(task_id, task, event):

    try:
        def progress_callback(progress):
            if event.is_set():
                raise MissionCancelled(
                    "Mission cancelled by user."
                )

            update_task_progress(task_id, progress)

        result = coordinator.execute_task(
            task,
            progress_callback=progress_callback,
            cancellation_check=event.is_set
        )

        # Prevent a cancelled mission from being marked completed.
        if event.is_set():
            raise MissionCancelled(
                "Mission cancelled by user."
            )

        quality_score = result["verifier"].get(
            "quality_score"
        )

        complete_task(
            task_id=task_id,
            quality_score=quality_score,
            result=result
        )

        print(f"Mission {task_id} completed successfully.")

    except MissionCancelled:
        mark_mission_cancelled(task_id)
        print(f"Mission {task_id} was cancelled.")

    except Exception as error:
        print(f"Mission {task_id} failed: {error}")
        fail_task(task_id, str(error))

    finally:
        remove_mission_event(task_id)


def start_mission(task_id, task, background_tasks):
    event = register_mission_event(task_id)

    background_tasks.add_task(
        run_mission_in_background,
        task_id,
        task,
        event
    )


# POST: Create a new mission
@router.post("/tasks")
def create_task(
    request: TaskRequest,
    background_tasks: BackgroundTasks
):

    allowed_priorities = ["Low", "Medium", "High"]

    if request.priority not in allowed_priorities:
        raise HTTPException(
            status_code=400,
            detail="Priority must be Low, Medium, or High."
        )

    if request.deadline and request.deadline < date.today():
        raise HTTPException(
            status_code=400,
            detail="Deadline cannot be in the past."
        )

    try:
        task_id = create_task_record(
            request.task,
            priority=request.priority,
            deadline=(
                request.deadline.isoformat()
                if request.deadline
                else None
            )
        )

        start_mission(
            task_id,
            request.task,
            background_tasks
        )

        return {
            "success": True,
            "message": "Mission started.",
            "task_id": task_id,
            "status": "running",
            "priority": request.priority,
            "deadline": (
                request.deadline.isoformat()
                if request.deadline
                else None
            )
        }

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except Exception as error:
        print(f"Could not start mission: {error}")

        raise HTTPException(
            status_code=500,
            detail="Mission Control could not start the task."
        )


# POST: Cancel a running mission
@router.post("/tasks/{task_id}/cancel")
def cancel_task(task_id: int):

    connection = get_connection()

    try:
        cursor = connection.cursor()

        cursor.execute(
            "SELECT status FROM tasks WHERE id = ?",
            (task_id,)
        )

        row = cursor.fetchone()

        if row is None:
            raise HTTPException(
                status_code=404,
                detail="Task not found."
            )

        if row["status"] != "running":
            raise HTTPException(
                status_code=400,
                detail=f"Cannot cancel a mission with status '{row['status']}'."
            )

    finally:
        connection.close()

    event = get_mission_event(task_id)

    if event:
        event.set()

    mark_mission_cancelled(task_id)

    return {
        "success": True,
        "task_id": task_id,
        "status": "cancelled",
        "message": "Mission cancellation requested."
    }


# POST: Retry a failed or cancelled mission
@router.post("/tasks/{task_id}/retry")
def retry_task(
    task_id: int,
    background_tasks: BackgroundTasks
):

    connection = get_connection()

    try:
        cursor = connection.cursor()

        cursor.execute("""
            SELECT task, priority, deadline, status
            FROM tasks
            WHERE id = ?
        """, (task_id,))

        row = cursor.fetchone()

        if row is None:
            raise HTTPException(
                status_code=404,
                detail="Task not found."
            )

        original = dict(row)

    finally:
        connection.close()

    if original["status"] == "running":
        raise HTTPException(
            status_code=400,
            detail="This mission is already running."
        )

    try:
        new_task_id = create_task_record(
            original["task"],
            priority=original["priority"] or "Medium",
            deadline=original["deadline"]
        )

        start_mission(
            new_task_id,
            original["task"],
            background_tasks
        )

        return {
            "success": True,
            "message": "Mission retry started as a new task.",
            "original_task_id": task_id,
            "task_id": new_task_id,
            "status": "running"
        }

    except Exception as error:
        print(f"Could not retry mission: {error}")

        raise HTTPException(
            status_code=500,
            detail="Mission Control could not retry the task."
        )


# GET: Retrieve all saved tasks
@router.get("/tasks")
def get_all_tasks():

    connection = get_connection()

    try:
        cursor = connection.cursor()

        cursor.execute("""
            SELECT id, task, status, quality_score,
                   created_at, progress_json,
                   priority, deadline
            FROM tasks
            ORDER BY id DESC
        """)

        rows = cursor.fetchall()
        tasks = []

        for row in rows:
            task = dict(row)

            if task.get("progress_json"):
                task["progress"] = json.loads(
                    task["progress_json"]
                )
            else:
                task["progress"] = None

            tasks.append(task)

        return {
            "success": True,
            "total_tasks": len(tasks),
            "tasks": tasks
        }

    finally:
        connection.close()


# GET: Retrieve one task with its complete result
@router.get("/tasks/{task_id}")
def get_task(task_id: int):

    connection = get_connection()

    try:
        cursor = connection.cursor()

        cursor.execute(
            "SELECT * FROM tasks WHERE id = ?",
            (task_id,)
        )

        row = cursor.fetchone()

        if row is None:
            raise HTTPException(
                status_code=404,
                detail="Task not found."
            )

        task = dict(row)

        if task.get("result_json"):
            task["result_json"] = json.loads(
                task["result_json"]
            )

        if task.get("progress_json"):
            task["progress"] = json.loads(
                task["progress_json"]
            )
        else:
            task["progress"] = None

        return {
            "success": True,
            "task": task
        }

    finally:
        connection.close()


# GET: Retrieve live progress of one task
@router.get("/tasks/{task_id}/progress")
def get_task_progress(task_id: int):

    connection = get_connection()

    try:
        cursor = connection.cursor()

        cursor.execute("""
            SELECT id, status, progress_json
            FROM tasks
            WHERE id = ?
        """, (task_id,))

        row = cursor.fetchone()

        if row is None:
            raise HTTPException(
                status_code=404,
                detail="Task not found."
            )

        task = dict(row)

        if task.get("progress_json"):
            task["progress"] = json.loads(
                task["progress_json"]
            )
        else:
            task["progress"] = None

        return {
            "success": True,
            "task_id": task["id"],
            "status": task["status"],
            "progress": task["progress"]
        }

    finally:
        connection.close()
