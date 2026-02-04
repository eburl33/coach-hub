import Layout from "../layouts/AppLayout";
import ToDoList from "../components/home/ToDoList";
import Scheduler from "../components/calendar/Scheduler";

function Homepage() {
  return (
    <Layout>
      <h1 className="pageTitle">Welcome to CoachHub</h1>

      <section className="scheduleSection">
        <header className="sectionHeader">
          {/* <h2>Schedule</h2> */}
          <p className="muted scheduleHint">
            Drag to move sessions • Double click to edit • Drag on grid to
            create
          </p>
        </header>

        <div className="scheduleLayout">
          <aside className="quickAddCol">
            {/* instructions OUTSIDE the card, aligned like calendar note */}
            {/* <header className="remindersTopRow">
              <p className="muted remindersHint">Double click to edit</p>
            </header> */}

            {/* Reminders title INSIDE the card */}
            <div className="panel">
              <div className="panelHeader">
                <h2>Reminders</h2>
              </div>

              {/* push form + tasks down */}
              <div className="panelBody remindersBody">
                <ToDoList />
              </div>
            </div>
          </aside>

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
