import Layout from "../components/Layout";
import ToDoList from "../components/home/ToDoList";
// import DaySchedule from "../components/DaySchedule";
import Scheduler from "../components/calendar/Scheduler";
function Homepage() {
  return (
    <Layout>
      <h1 className="pageTitle">Welcome to CoachHub</h1>

      <div className="homeGrid">
        <div className="panel">
          <div className="panelHeader">
            <h2>Quick Add</h2>
            <span className="muted">Add schedule items</span>
          </div>
          <ToDoList />
        </div>

        {/* Daily view goes here */}
        {/* <DaySchedule /> */}
        <Scheduler />
      </div>
    </Layout>
  );
}

export default Homepage;
