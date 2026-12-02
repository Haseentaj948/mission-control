
import json
import time
import csv
import io
from datetime import date

import requests
import streamlit as st

API = "http://127.0.0.1:8000"

st.set_page_config(
    page_title="Mission Control | AI Operations",
    page_icon="🚀",
    layout="wide",
    initial_sidebar_state="expanded",
)

# =========================================================
# SESSION STATE
# =========================================================

defaults = {
    "workspace_page": "Overview",
    "mission_brief": "",
    "mission_template": "Custom Mission",
    "mission_priority": "Medium",
    "mission_deadline_enabled": False,
    "mission_deadline": date.today(),
    "navigate_to_launch": False,
}

for key, value in defaults.items():
    if key not in st.session_state:
        st.session_state[key] = value

if st.session_state.get("navigate_to_launch"):
    st.session_state["workspace_page"] = "Launch Mission"
    st.session_state["navigate_to_launch"] = False


# =========================================================
# ANIMATED PROFESSIONAL UI
# =========================================================

st.markdown("""
<style>
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Space+Grotesk:wght@400;500;600;700&display=swap');

:root {
    --bg: #050914;
    --panel: #0b1425;
    --panel2: #101d32;
    --line: rgba(130, 164, 230, .16);
    --muted: #8495b5;
    --text: #edf4ff;
    --blue: #648cff;
    --cyan: #53d9ee;
    --purple: #a17cff;
    --green: #5de0b4;
}

html, body, [class*="css"] {
    font-family: 'DM Sans', sans-serif;
}

.stApp {
    background:
        radial-gradient(ellipse at 75% 0%, rgba(70, 91, 210, .18), transparent 35%),
        radial-gradient(ellipse at 5% 40%, rgba(34, 172, 195, .09), transparent 30%),
        linear-gradient(135deg, #050914, #080e1b 55%, #050914);
    color: var(--text);
}

[data-testid="stHeader"] {
    background: rgba(5, 9, 20, .72);
}

[data-testid="stSidebar"] {
    background: rgba(6, 12, 24, .98);
    border-right: 1px solid var(--line);
}

[data-testid="stSidebar"] > div:first-child {
    padding-top: 1.2rem;
}

.block-container {
    max-width: 1500px;
    padding-top: 1.8rem;
    padding-bottom: 3rem;
}

h1, h2, h3 {
    font-family: 'Space Grotesk', sans-serif !important;
    letter-spacing: -.035em;
    color: var(--text) !important;
}

p, label, .stMarkdown {
    color: #c8d5eb;
}

div[data-testid="stMetric"] {
    background: linear-gradient(145deg, rgba(17, 30, 53, .96), rgba(9, 16, 30, .96));
    border: 1px solid var(--line);
    border-radius: 17px;
    padding: 18px 21px;
    transition: .25s ease;
}

div[data-testid="stMetric"]:hover {
    border-color: rgba(100, 140, 255, .45);
    transform: translateY(-3px);
    box-shadow: 0 12px 35px rgba(0, 0, 0, .18);
}

div[data-testid="stMetricLabel"] {
    color: #9baac6;
    font-size: .78rem;
    letter-spacing: .06em;
}

div[data-testid="stMetricValue"] {
    color: #f4f7ff;
    font-family: 'Space Grotesk', sans-serif;
}

.stButton > button,
.stDownloadButton > button {
    border: 1px solid rgba(100, 140, 255, .35);
    border-radius: 11px;
    background: linear-gradient(120deg, #5678ed, #654de0);
    color: white;
    font-weight: 700;
    padding: .65rem 1rem;
    transition: all .22s ease;
}

.stButton > button:hover,
.stDownloadButton > button:hover {
    border-color: #9bb3ff;
    box-shadow: 0 0 24px rgba(91, 119, 255, .28);
    transform: translateY(-2px);
}

.stTextArea textarea,
.stTextInput input,
[data-baseweb="select"] > div {
    background: #0a1323 !important;
    color: #edf4ff !important;
    border: 1px solid var(--line) !important;
    border-radius: 11px !important;
}

div[data-testid="stVerticalBlockBorderWrapper"] {
    background: linear-gradient(145deg, rgba(15, 26, 46, .85), rgba(8, 14, 27, .94));
    border: 1px solid var(--line);
    border-radius: 17px;
}

hr {
    border-color: var(--line) !important;
}

.hero {
    position: relative;
    overflow: hidden;
    padding: 32px;
    border-radius: 24px;
    margin-bottom: 25px;
    border: 1px solid rgba(105, 140, 255, .26);
    background:
        radial-gradient(circle at 85% 45%, rgba(86, 112, 255, .20), transparent 25%),
        linear-gradient(115deg, rgba(20, 36, 70, .97), rgba(9, 17, 32, .97) 68%, rgba(12, 35, 52, .9));
    animation: heroFade .8s ease both;
}

.hero:after {
    content: "";
    position: absolute;
    width: 230px;
    height: 230px;
    right: -60px;
    top: -80px;
    border-radius: 50%;
    border: 1px solid rgba(100, 160, 255, .25);
    box-shadow:
        0 0 0 28px rgba(100, 160, 255, .04),
        0 0 0 60px rgba(100, 160, 255, .025),
        0 0 55px rgba(65, 110, 255, .16);
    animation: orbit 18s linear infinite;
}

.hero-kicker {
    color: #88a8ff;
    text-transform: uppercase;
    letter-spacing: .17em;
    font-size: .72rem;
    font-weight: 800;
}

.hero-title {
    font: 700 2.55rem 'Space Grotesk', sans-serif;
    color: #f3f6ff;
    margin: 9px 0;
    line-height: 1.12;
}

.hero-sub {
    color: #afbdd7;
    font-size: 1rem;
    max-width: 680px;
    margin: 0;
}

.section-kicker {
    color: #829fff;
    font-size: .72rem;
    font-weight: 800;
    letter-spacing: .15em;
    text-transform: uppercase;
}

.mission-title {
    font: 600 1.02rem 'Space Grotesk', sans-serif;
    color: #eef3ff;
}

.muted {
    color: #8d9bb6;
    font-size: .84rem;
}

.status-pill {
    display: inline-block;
    padding: 5px 10px;
    border-radius: 20px;
    background: rgba(47, 201, 146, .10);
    border: 1px solid rgba(47, 201, 146, .24);
    color: #69ddb5;
    font-size: .72rem;
    font-weight: 800;
}

.sidebar-brand {
    font: 700 1.2rem 'Space Grotesk', sans-serif;
    color: #f1f5ff;
}

.sidebar-caption {
    color: #8291ae;
    font-size: .8rem;
    margin-top: 5px;
}

.core-wrap {
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 210px;
    position: relative;
}

.ai-core {
    width: 132px;
    height: 132px;
    border-radius: 50%;
    background:
        radial-gradient(circle at 35% 30%, #d7f8ff, #72cfff 12%, #4c65ff 38%, #191d55 68%, #080d1c 75%);
    box-shadow:
        0 0 25px rgba(75, 130, 255, .65),
        0 0 70px rgba(70, 100, 255, .35),
        inset 0 0 25px rgba(180, 230, 255, .3);
    animation: corePulse 3.2s ease-in-out infinite;
    position: relative;
}

.ai-core:before,
.ai-core:after {
    content: "";
    position: absolute;
    inset: -18px;
    border: 1px solid rgba(95, 160, 255, .5);
    border-radius: 50%;
    animation: ringRotate 9s linear infinite;
}

.ai-core:after {
    inset: -33px;
    border-color: rgba(130, 110, 255, .28);
    animation-duration: 14s;
    animation-direction: reverse;
}

.workflow {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 12px;
    margin: 15px 0 22px;
}

.workflow-node {
    padding: 17px 12px;
    border-radius: 14px;
    background: linear-gradient(145deg, rgba(18, 31, 55, .95), rgba(9, 15, 28, .95));
    border: 1px solid rgba(120, 150, 210, .17);
    text-align: center;
    position: relative;
    animation: nodeEnter .55s ease both;
}

.workflow-node.active {
    border-color: rgba(86, 211, 239, .7);
    box-shadow: 0 0 24px rgba(65, 185, 230, .16);
}

.workflow-node.done {
    border-color: rgba(70, 220, 170, .5);
    background: linear-gradient(145deg, rgba(15, 48, 48, .75), rgba(9, 22, 31, .95));
}

.workflow-num {
    font-size: .68rem;
    color: #819eff;
    font-weight: 800;
    letter-spacing: .12em;
}

.workflow-name {
    color: #f0f5ff;
    font-weight: 700;
    margin-top: 6px;
}

.workflow-state {
    color: #8c9bb8;
    font-size: .72rem;
    margin-top: 5px;
}

.live-dot {
    display: inline-block;
    width: 7px;
    height: 7px;
    background: #5ee2b4;
    border-radius: 50%;
    box-shadow: 0 0 12px rgba(94, 226, 180, .75);
    margin-right: 7px;
    animation: dotBlink 1.5s ease-in-out infinite;
}

@keyframes heroFade {
    from { opacity: 0; transform: translateY(12px); }
    to { opacity: 1; transform: translateY(0); }
}

@keyframes orbit {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
}

@keyframes corePulse {
    0%, 100% { transform: scale(1); filter: brightness(1); }
    50% { transform: scale(1.06); filter: brightness(1.2); }
}

@keyframes ringRotate {
    from { transform: rotate(0deg) scaleX(1); }
    to { transform: rotate(360deg) scaleX(1); }
}

@keyframes dotBlink {
    0%, 100% { opacity: 1; }
    50% { opacity: .35; }
}

@keyframes nodeEnter {
    from { opacity: 0; transform: translateY(8px); }
    to { opacity: 1; transform: translateY(0); }
}

@media (max-width: 700px) {
    .hero-title { font-size: 1.8rem; }
    .workflow { grid-template-columns: repeat(2, 1fr); }
}
</style>
""", unsafe_allow_html=True)


# =========================================================
# API FUNCTIONS
# =========================================================

def api_get(path, timeout=15):
    try:
        response = requests.get(f"{API}{path}", timeout=timeout)
        response.raise_for_status()
        return response.json()
    except requests.exceptions.RequestException as exc:
        st.error("Backend connection unavailable. Keep FastAPI running.")
        st.caption(str(exc))
        return None


def api_post_task(task, priority="Medium", deadline=None):
    try:
        response = requests.post(
            f"{API}/api/tasks",
            json={
                "task": task,
                "priority": priority,
                "deadline": deadline,
            },
            timeout=30,
        )
        response.raise_for_status()
        return response.json()

    except requests.exceptions.HTTPError:
        try:
            st.error(response.json().get("detail", "Backend rejected this mission."))
        except Exception:
            st.error("Backend rejected this mission.")
    except requests.exceptions.Timeout:
        st.warning("Backend response timed out. Check the backend terminal.")
    except requests.exceptions.RequestException as exc:
        st.error("Could not reach FastAPI.")
        st.caption(str(exc))

    return None


def get_tasks():
    payload = api_get("/api/tasks")
    return payload.get("tasks", []) if payload else []


def get_task_detail(task_id):
    payload = api_get(f"/api/tasks/{task_id}")
    return payload.get("task") if payload else None


# =========================================================
# MISSION TEMPLATES
# =========================================================

mission_templates = {
    "Custom Mission": "",
    "Study Planner": (
        "Create a practical study plan for [subject or exam]. "
        "Divide topics into manageable daily tasks, include revision, "
        "practice questions and a realistic weekly schedule."
    ),
    "Career Roadmap": (
        "Create a beginner-friendly roadmap for [career]. Include "
        "skills, learning sequence, projects, free resources, portfolio "
        "preparation and interview practice."
    ),
    "Project Planner": (
        "Create a step-by-step development plan for [project]. Include "
        "goals, features, technology stack, folder structure, phases, "
        "testing and deployment."
    ),
    "Report Generator": (
        "Write a structured report about [topic]. Include introduction, "
        "objectives, explanation, findings and conclusion. Do not invent "
        "citations or unsupported facts."
    ),
    "Startup Strategy": (
        "Create a practical startup strategy for [idea]. Include target "
        "users, problem, solution, MVP features, business model, risks "
        "and a 30-day action plan."
    ),
}


def apply_mission_template():
    chosen = st.session_state.get("mission_template", "Custom Mission")
    st.session_state["mission_brief"] = mission_templates.get(chosen, "")


# =========================================================
# WORKFLOW VISUAL
# =========================================================

def render_workflow(current_agent="", completed_agents=None):
    completed_agents = completed_agents or []
    completed_lower = [str(x).lower() for x in completed_agents]
    current_lower = str(current_agent).lower()

    agents = [
        ("01", "Planner"),
        ("02", "Researcher"),
        ("03", "Writer"),
        ("04", "Verifier"),
    ]

    html = '<div class="workflow">'

    for number, name in agents:
        name_lower = name.lower()

        if any(name_lower in x for x in completed_lower):
            state = "COMPLETE"
            css_class = "done"
        elif name_lower in current_lower:
            state = "IN PROGRESS"
            css_class = "active"
        else:
            state = "STANDBY"
            css_class = ""

        html += f"""
        <div class="workflow-node {css_class}">
            <div class="workflow-num">AGENT {number}</div>
            <div class="workflow-name">{name}</div>
            <div class="workflow-state">{state}</div>
        </div>
        """

    html += "</div>"
    st.markdown(html, unsafe_allow_html=True)


# =========================================================
# MISSION EXECUTION
# =========================================================

def run_mission_with_progress(task, priority, deadline):
    payload = api_post_task(task, priority, deadline)

    if not payload or not payload.get("success"):
        return None

    task_id = payload.get("task_id")

    if not task_id:
        st.error("Backend did not return a mission ID.")
        return None

    st.success(f"Mission launched · ID {task_id}")

    st.markdown(
        '<div class="core-wrap"><div class="ai-core"></div></div>',
        unsafe_allow_html=True,
    )

    progress_bar = st.progress(0)
    status_box = st.empty()
    workflow_box = st.empty()

    start_time = time.time()
    timeout_seconds = 600

    while time.time() - start_time < timeout_seconds:
        progress_data = api_get(f"/api/tasks/{task_id}/progress")

        if not progress_data:
            status_box.info("Waiting for mission telemetry...")
            time.sleep(2)
            continue

        progress = progress_data.get("progress", {})
        status = progress_data.get("status", "running")
        percent = progress.get("progress_percent", 0)
        current_agent = progress.get("current_agent", "Starting...")
        completed_agents = progress.get("completed_agents", [])

        progress_bar.progress(max(0, min(int(percent), 100)))

        status_box.markdown(
            f"**MISSION STATUS:** `{status.upper()}`  \n"
            f"**ACTIVE AGENT:** {current_agent}  \n"
            f"**COMPLETION:** {percent}%"
        )

        with workflow_box.container():
            render_workflow(current_agent, completed_agents)

        if status == "completed":
            progress_bar.progress(100)
            detail = get_task_detail(task_id)

            if not detail:
                st.error("Mission finished, but the report could not be loaded.")
                return None

            result = detail.get("result_json", {})

            if isinstance(result, str):
                try:
                    result = json.loads(result)
                except json.JSONDecodeError:
                    result = {}

            return result

        if status == "failed":
            st.error("Mission failed. Check the backend terminal.")
            detail = get_task_detail(task_id)
            if detail:
                st.json(detail)
            return None

        time.sleep(2)

    st.warning("Mission is still running. Check the Mission Archive.")
    return None


# =========================================================
# REPORT COMPONENT
# =========================================================

def render_report(result):
    if not isinstance(result, dict):
        st.warning("Report data is not available.")
        return

    report = result.get("final_report", "")
    verifier = result.get("verifier", {})
    score = verifier.get("quality_score", "—")

    st.markdown(
        f"#### Final mission output "
        f"<span class='status-pill'>QUALITY SCORE · {score}</span>",
        unsafe_allow_html=True,
    )

    st.markdown(report or "No final report was returned.")

    if report:
        st.download_button(
            "↓  Download Markdown Report",
            data=report,
            file_name="mission_report.md",
            mime="text/markdown",
            key=f"report_download_{st.session_state.get('report_key', 0)}",
        )

    with st.expander("View verifier review"):
        st.json(verifier)


# =========================================================
# SIDEBAR NAVIGATION
# =========================================================

with st.sidebar:
    st.markdown(
        "<div class='sidebar-brand'>◈ MISSION CONTROL</div>",
        unsafe_allow_html=True,
    )
    st.markdown(
        "<div class='sidebar-caption'>AUTONOMOUS AI WORKSPACE</div>",
        unsafe_allow_html=True,
    )

    st.markdown("---")

    page = st.radio(
        "NAVIGATION",
        [
            "Overview",
            "Launch Mission",
            "Mission Archive",
            "Agent Systems",
        ],
        key="workspace_page",
    )

    st.markdown("---")
    st.markdown(
        "<span class='live-dot'></span> API WORKSPACE",
        unsafe_allow_html=True,
    )
    st.caption("FastAPI · Local backend")

    st.markdown(
        "<span class='live-dot'></span> AI ORCHESTRATION",
        unsafe_allow_html=True,
    )
    st.caption("Planner · Researcher · Writer · Verifier")

    st.markdown("---")
    st.caption("MISSION CONTROL / PREMIUM BUILD")


# =========================================================
# DATA + ANALYTICS
# =========================================================

tasks = get_tasks()

completed = [x for x in tasks if x.get("status") == "completed"]
failed = [x for x in tasks if x.get("status") == "failed"]
running = [x for x in tasks if x.get("status") == "running"]

scores = [
    float(x["quality_score"])
    for x in completed
    if x.get("quality_score") is not None
]

average_score = round(sum(scores) / len(scores), 1) if scores else 0

success_rate = (
    round(len(completed) / len(tasks) * 100, 1)
    if tasks else 0
)


# =========================================================
# OVERVIEW
# =========================================================

if page == "Overview":

    st.markdown("""
    <div class="hero">
        <div class="hero-kicker">AUTONOMOUS WORKFLOW · HUMAN DIRECTED</div>
        <div class="hero-title">Your AI team.<br>One command centre.</div>
        <p class="hero-sub">
            Coordinate intelligent agents, execute missions,
            and transform a single instruction into a reviewed deliverable.
        </p>
    </div>
    """, unsafe_allow_html=True)

    m1, m2, m3, m4 = st.columns(4)
    m1.metric("TOTAL MISSIONS", len(tasks))
    m2.metric("COMPLETED", len(completed))
    m3.metric("SUCCESS RATE", f"{success_rate}%")
    m4.metric("AVG. REVIEW SCORE", f"{average_score}%")

    st.markdown("<br>", unsafe_allow_html=True)

    left, right = st.columns([1.15, 1])

    with left:
        st.markdown(
            "<div class='section-kicker'>AI ORCHESTRATION</div>",
            unsafe_allow_html=True,
        )
        st.subheader("Agent network")

        st.markdown(
            '<div class="core-wrap"><div class="ai-core"></div></div>',
            unsafe_allow_html=True,
        )

        render_workflow()

        st.caption(
            "Four specialized agents coordinated through your backend."
        )

    with right:
        st.markdown(
            "<div class='section-kicker'>PERFORMANCE</div>",
            unsafe_allow_html=True,
        )
        st.subheader("Mission quality")

        if scores:
            st.bar_chart(
                {"Quality score": scores},
                height=220,
            )
        else:
            st.info("Complete a mission to populate performance analytics.")

        st.metric("FAILED MISSIONS", len(failed))
        st.metric("CURRENTLY RUNNING", len(running))

    st.markdown("---")
    st.markdown(
        "<div class='section-kicker'>RECENT ACTIVITY</div>",
        unsafe_allow_html=True,
    )
    st.subheader("Latest missions")

    if not tasks:
        st.info("No missions yet. Launch your first mission.")
    else:
        for item in tasks[:5]:
            with st.container(border=True):
                col1, col2 = st.columns([5, 1])

                with col1:
                    st.markdown(
                        f"<div class='mission-title'>"
                        f"MISSION / {int(item.get('id', 0)):04d}"
                        f"</div>",
                        unsafe_allow_html=True,
                    )
                    st.write(item.get("task", "Untitled mission"))
                    st.caption(
                        f"{item.get('created_at', 'Date unavailable')} "
                        f"· {item.get('status', 'unknown').upper()}"
                    )
                    st.caption(
                        f"Priority: {item.get('priority', 'Medium')} "
                        f"· Deadline: {item.get('deadline') or 'Not set'}"
                    )

                with col2:
                    score = item.get("quality_score")
                    st.metric(
                        "Score",
                        f"{score}%" if score is not None else "—",
                    )


# =========================================================
# LAUNCH MISSION
# =========================================================

elif page == "Launch Mission":

    st.markdown(
        "<div class='section-kicker'>MISSION CONSOLE / NEW EXECUTION</div>",
        unsafe_allow_html=True,
    )
    st.title("Launch a mission")
    st.write(
        "Define the objective. Your agent team will coordinate "
        "the workflow and return a structured deliverable."
    )

    with st.container(border=True):

        st.selectbox(
            "MISSION TEMPLATE",
            list(mission_templates.keys()),
            key="mission_template",
            on_change=apply_mission_template,
        )

        task = st.text_area(
            "MISSION BRIEF",
            height=180,
            max_chars=2000,
            key="mission_brief",
            placeholder=(
                "Describe the goal, expected output and any constraints..."
            ),
        )

        col1, col2 = st.columns(2)

        with col1:
            priority = st.selectbox(
                "PRIORITY",
                ["Low", "Medium", "High"],
                key="mission_priority",
            )

        with col2:
            set_deadline = st.checkbox(
                "Set deadline",
                key="mission_deadline_enabled",
            )

        deadline = None

        if set_deadline:
            selected_date = st.date_input(
                "MISSION DEADLINE",
                key="mission_deadline",
                min_value=date.today(),
            )
            deadline = selected_date.isoformat()

        st.markdown(
            "<span class='live-dot'></span> "
            "PLANNER → RESEARCHER → WRITER → VERIFIER",
            unsafe_allow_html=True,
        )

        launch = st.button(
            "🚀  EXECUTE MISSION",
            type="primary",
            use_container_width=True,
        )

    if launch:
        if len(task.strip()) < 5:
            st.warning("Please enter a mission brief with at least 5 characters.")
        else:
            st.markdown(
                "<div class='section-kicker'>LIVE EXECUTION TELEMETRY</div>",
                unsafe_allow_html=True,
            )

            result = run_mission_with_progress(
                task.strip(),
                priority,
                deadline,
            )

            if result:
                st.success("Mission completed successfully.")
                render_report(result)

                with st.expander("Inspect individual agent outputs"):
                    for agent in ["planner", "researcher", "writer", "verifier"]:
                        st.markdown(f"**{agent.title()} Agent**")
                        st.json(result.get(agent, {}))


# =========================================================
# MISSION ARCHIVE
# =========================================================

elif page == "Mission Archive":

    st.markdown(
        "<div class='section-kicker'>PERSISTENT RECORDS / HISTORY</div>",
        unsafe_allow_html=True,
    )
    st.title("Mission archive")

    top1, top2 = st.columns([1, 1])

    with top1:
        if st.button("↻ Refresh archive"):
            st.rerun()

    with top2:
        csv_buffer = io.StringIO()
        fields = [
            "id", "task", "status", "priority",
            "deadline", "quality_score", "created_at",
        ]
        writer = csv.DictWriter(csv_buffer, fieldnames=fields)
        writer.writeheader()

        for item in tasks:
            writer.writerow({
                field: item.get(field, "")
                for field in fields
            })

        st.download_button(
            "↓ Export archive CSV",
            data=csv_buffer.getvalue(),
            file_name="mission_archive.csv",
            mime="text/csv",
        )

    search_text = st.text_input(
        "Search missions",
        placeholder="Search by task description...",
    )

    f1, f2 = st.columns(2)

    with f1:
        status_filter = st.selectbox(
            "STATUS",
            ["All", "Completed", "Running", "Failed"],
        )

    with f2:
        priority_filter = st.selectbox(
            "PRIORITY",
            ["All", "Low", "Medium", "High"],
        )

    filtered_tasks = [
        item for item in tasks
        if search_text.lower() in item.get("task", "").lower()
    ]

    if status_filter != "All":
        filtered_tasks = [
            item for item in filtered_tasks
            if item.get("status", "").lower() == status_filter.lower()
        ]

    if priority_filter != "All":
        filtered_tasks = [
            item for item in filtered_tasks
            if item.get("priority", "Medium") == priority_filter
        ]

    st.caption(f"{len(filtered_tasks)} missions found")

    if not filtered_tasks:
        st.info("No missions match these filters.")
    else:
        choices = {
            f"#{item.get('id')} · {item.get('task', '')[:85]}":
            item.get("id")
            for item in filtered_tasks
        }

        selected_label = st.selectbox(
            "Select mission",
            list(choices.keys()),
        )
        selected_id = choices[selected_label]

        detail = get_task_detail(selected_id)

        if detail:
            st.markdown(
                f"<span class='status-pill'>"
                f"{detail.get('status', 'UNKNOWN').upper()}"
                f"</span>",
                unsafe_allow_html=True,
            )

            st.subheader(detail.get("task", "Mission details"))

            st.caption(
                f"ID: {selected_id} · Created: "
                f"{detail.get('created_at', '—')} · "
                f"Score: {detail.get('quality_score', '—')}"
            )

            st.caption(
                f"Priority: {detail.get('priority', 'Medium')} "
                f"· Deadline: {detail.get('deadline') or 'Not set'}"
            )

            action1, action2 = st.columns(2)

            with action1:
                if st.button(
                    "🔄 Retry mission",
                    key=f"retry_{selected_id}",
                    use_container_width=True,
                ):
                    retry_deadline = detail.get("deadline")

                    if retry_deadline:
                        try:
                            if date.fromisoformat(retry_deadline) < date.today():
                                retry_deadline = None
                        except ValueError:
                            retry_deadline = None

                    retry_result = run_mission_with_progress(
                        detail.get("task", ""),
                        detail.get("priority", "Medium"),
                        retry_deadline,
                    )

                    if retry_result:
                        st.success("Retry completed.")
                        render_report(retry_result)

            with action2:
                if st.button(
                    "📋 Duplicate mission",
                    key=f"duplicate_{selected_id}",
                    use_container_width=True,
                ):
                    st.session_state["mission_brief"] = detail.get("task", "")
                    st.session_state["mission_template"] = "Custom Mission"
                    st.session_state["mission_priority"] = detail.get(
                        "priority", "Medium"
                    )

                    saved_deadline = detail.get("deadline")
                    if saved_deadline:
                        try:
                            parsed_deadline = date.fromisoformat(saved_deadline)
                            if parsed_deadline >= date.today():
                                st.session_state["mission_deadline_enabled"] = True
                                st.session_state["mission_deadline"] = parsed_deadline
                            else:
                                st.session_state["mission_deadline_enabled"] = False
                        except ValueError:
                            st.session_state["mission_deadline_enabled"] = False
                    else:
                        st.session_state["mission_deadline_enabled"] = False

                    st.session_state["navigate_to_launch"] = True
                    st.rerun()

            raw = detail.get("result_json", {})

            if isinstance(raw, str):
                try:
                    raw = json.loads(raw)
                except json.JSONDecodeError:
                    raw = {}

            render_report(raw)

            with st.expander("Full execution record"):
                st.json(raw)


# =========================================================
# AGENT SYSTEMS
# =========================================================

elif page == "Agent Systems":

    st.markdown(
        "<div class='section-kicker'>SYSTEM MAP / AGENT ARCHITECTURE</div>",
        unsafe_allow_html=True,
    )
    st.title("Agent systems")

    st.markdown("""
    Mission Control uses a sequential multi-agent workflow.
    Each agent contributes a specialized stage to the final result.
    """)

    render_workflow()

    stages = [
        (
            "01", "Planner Agent",
            "Mission brief → structured plan",
            "Breaks the request into a clear objective and actionable steps.",
        ),
        (
            "02", "Researcher Agent",
            "Plan → context and findings",
            "Organizes relevant information, assumptions and knowledge gaps.",
        ),
        (
            "03", "Writer Agent",
            "Context → final deliverable",
            "Creates the report or output in a structured format.",
        ),
        (
            "04", "Verifier Agent",
            "Deliverable → quality review",
            "Checks task alignment, completeness and consistency.",
        ),
    ]

    for number, name, flow, description in stages:
        with st.container(border=True):
            st.markdown(
                f"<div class='section-kicker'>STAGE {number}</div>",
                unsafe_allow_html=True,
            )
            st.markdown(
                f"<div class='mission-title'>{name}</div>",
                unsafe_allow_html=True,
            )
            st.markdown(
                f"<div class='muted'>{flow}</div>",
                unsafe_allow_html=True,
            )
            st.write(description)

    st.info(
        "Current system: coordinated AI agents with persistent mission records. "
        "Live external web research and source citations can be integrated later."
    )
