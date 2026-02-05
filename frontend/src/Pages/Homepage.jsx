import Layout from "../layouts/AppLayout";
import ToDoList from "../components/home/ToDoList";
import Scheduler from "../components/calendar/Scheduler";
import Availability from "../components/dashboard/Availability";

function Homepage() {
  return (
    <Layout>
      <div className="homeTitleBar">
        <h1 className="pageTitle brandTitle">
          Welcome to <span className="brandWord">CoachHub</span>
        </h1>
      </div>

      <section className="scheduleSection">
        <header className="sectionHeader">
          <p className="muted scheduleHint">
            Drag to move sessions • Double click to edit
          </p>
        </header>

        <div className="scheduleLayout">
          {/* LEFT COLUMN */}
          <aside className="quickAddCol">
            {/* Reminders */}
            <div className="panel remindersPanel">
              <div className="panelHeader">
                <h2>Reminders</h2>
                <span className="hoverHint">Double-click to edit</span>
              </div>

              <div className="panelBody remindersBody">
                <ToDoList />
              </div>
            </div>

            {/* Availability */}
            <section className="panel availabilityPanel">
              <div className="panelHeader availabilityHeader">
                <h2>Availability</h2>
              </div>

              <div className="availabilityBody">
                <Availability />
              </div>
            </section>
          </aside>

          {/* RIGHT COLUMN */}
          <div className="calendarCol">
            <Scheduler
              defaultView="day"
              views={["month", "week", "day", "agenda"]}
            />
          </div>
        </div>
      </section>
    </Layout>
  );
}

export default Homepage;
