import { Link } from "react-router-dom";
import ToDoList from "../components/ToDoList";
import NavBar from "../components/NavBar";

function Homepage() {
  return (
    <>
      <NavBar />
      <h1>Welcome to CoachHub</h1>
      <div>
        <ToDoList />
      </div>
    </>
  );
}

export default Homepage;
