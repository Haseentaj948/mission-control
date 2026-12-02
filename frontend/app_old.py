
import streamlit as st
import requests

API_URL = "http://127.0.0.1:8000"

st.set_page_config(
    page_title="Mission Control",
    page_icon="🚀",
    layout="wide"
)

# ---------- DESIGN ----------
st.markdown("""
<style>
.stApp {
    background: linear-gradient(135deg, #07111f, #101b35, #080d19);
    color: #e8eefc;
}
section[data-testid="stSidebar"] {
    background-color: #0b1426;
}
h1, h2, h3 {
    color: #eaf1ff;
}
div[data-testid="stMetric"] {
    background: #14213b;
    padding: 18px;
    border-radius: 14px;
    border: 1px solid #263b61;
}
.stButton button {
    background: #2563eb;
    color: white;
    border-radius: 10px;
    border: none;
}
</style>
""", unsafe_allow_html=True)

# ---------- SIDEBAR ----------
st.sidebar.title("🚀 MISSION CONTROL")
st.sidebar.caption("AI Multi-Agent Workspace")

page = st.sidebar.radio(
    "Navigation",
    [
        "Dashboard",
        "New Mission",
        "Mission History",
        "Agent Monitor"
    ]
)

st.sidebar.divider()
st.sidebar.success("Backend: FastAPI")
st.sidebar.info("AI Engine: Gemini")


# ---------- DASHBOARD ----------
if page == "Dashboard":

    st.title("🚀 Mission Control")
    st.write("Your AI team that works for you.")

    try:
        response = requests.get(
            f"{API_URL}/api/tasks",
            timeout=10
        )
        response.raise_for_status()
        data = response.json()

        tasks = data.get("tasks", [])
        total = data.get("total_tasks", 0)

        completed = sum(
            1 for task in tasks
            if task.get("status") == "completed"
        )

        scores = [
            task.get("quality_score")
            for task in tasks
            if task.get("quality_score") is not None
        ]

        average_score = (
            round(sum(scores) / len(scores), 1)
            if scores else 0
        )

        col1, col2, col3 = st.columns(3)

        col1.metric("Total Missions", total)
        col2.metric("Completed Missions", completed)
        col3.metric("Average Quality Score", f"{average_score}%")

        st.subheader("Recent Missions")

        if tasks:
            for task in tasks[:5]:
                with st.container(border=True):
                    st.write(f"**Mission #{task['id']}**")
                    st.write(task["task"])
                    st.caption(
                        f"Status: {task['status']} | "
                        f"Quality: {task.get('quality_score', 'N/A')}"
                    )
        else:
            st.info("No missions yet. Create your first mission!")

    except requests.exceptions.RequestException:
        st.error(
            "Cannot connect to the backend. "
            "Please start FastAPI first."
        )


# ---------- NEW MISSION ----------
elif page == "New Mission":

    st.title("🎯 Create a New Mission")
    st.write("Give your AI team a task to complete.")

    task = st.text_area(
        "Mission Description",
        placeholder=(
            "Example: Create a business plan for "
            "an AI education startup."
        ),
        height=180
    )

    if st.button("🚀 Launch Mission", use_container_width=True):

        if len(task.strip()) < 5:
            st.warning("Please enter a longer task description.")

        else:
            try:
                with st.spinner(
                    "Your AI agents are working. "
                    "This may take a few minutes..."
                ):
                    response = requests.post(
                        f"{API_URL}/api/tasks",
                        json={"task": task},
                        timeout=600
                    )

                response.raise_for_status()
                result = response.json()

                st.success("Mission completed successfully!")

                mission_data = result.get("data", {})
                verifier = mission_data.get("verifier", {})

                st.metric(
                    "Quality Score",
                    f"{verifier.get('quality_score', 'N/A')}%"
                )

                st.subheader("Final Report")

                report = mission_data.get(
                    "final_report",
                    "No report was returned."
                )

                st.markdown(report)

                st.download_button(
                    "📥 Download Report",
                    data=report,
                    file_name="mission_report.md",
                    mime="text/markdown"
                )

                with st.expander("View Agent Results"):
                    st.json(mission_data)

            except requests.exceptions.RequestException as error:
                st.error(f"Backend connection failed: {error}")

            except Exception as error:
                st.error(f"Something went wrong: {error}")


# ---------- MISSION HISTORY ----------
elif page == "Mission History":

    st.title("📚 Mission History")

    try:
        response = requests.get(
            f"{API_URL}/api/tasks",
            timeout=10
        )
        response.raise_for_status()

        tasks = response.json().get("tasks", [])

        if not tasks:
            st.info("No saved missions found.")

        else:
            for task in tasks:
                with st.expander(
                    f"Mission #{task['id']} — {task['task'][:70]}"
                ):
                    st.write("**Task:**", task["task"])
                    st.write("**Status:**", task["status"])
                    st.write(
                        "**Quality Score:**",
                        task.get("quality_score", "N/A")
                    )
                    st.write("**Created:**", task.get("created_at", ""))

                    if st.button(
                        "View Full Report",
                        key=f"view_{task['id']}"
                    ):
                        detail = requests.get(
                            f"{API_URL}/api/tasks/{task['id']}",
                            timeout=30
                        )
                        detail.raise_for_status()

                        saved = detail.json()["task"]
                        report = saved["result_json"].get(
                            "final_report",
                            "Report not available."
                        )

                        st.markdown(report)

    except requests.exceptions.RequestException:
        st.error("Cannot connect to the backend.")


# ---------- AGENT MONITOR ----------
elif page == "Agent Monitor":

    st.title("🤖 AI Agent Monitor")
    st.write("Mission Control uses four AI agents.")

    agents = [
        ("01", "Planner Agent", "Breaks the task into steps."),
        ("02", "Researcher Agent", "Collects findings and identifies gaps."),
        ("03", "Writer Agent", "Creates the final report."),
        ("04", "Verifier Agent", "Reviews quality and completeness.")
    ]

    for number, name, description in agents:
        with st.container(border=True):
            st.subheader(f"{number} — {name}")
            st.write(description)

    st.info(
        "Agent activity is currently shown after a mission completes. "
        "Live streaming will be added in a later improvement."
    )
