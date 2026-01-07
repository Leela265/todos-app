import React, { useEffect, useState } from "react";
import { auth, db } from "../utils/firebase";
import { useAuth } from "../context/AuthContext";
import {
  collection,
  query,
  where,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
} from "firebase/firestore";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export default function Todos() {
  const { logout, user } = useAuth();
  const [todos, setTodos] = useState([]);
  const [selectedTodo, setSelectedTodo] = useState(null);
  const [newTodo, setNewTodo] = useState("");
  const [editTodoTitle, setEditTodoTitle] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [filter, setFilter] = useState("all"); // all, completed, pending

  // Fetch todos
  useEffect(() => {
    if (!user) return;

    const q = query(collection(db, "todos"), where("uid", "==", user.uid));
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const todosArray = [];
      querySnapshot.forEach((doc) => {
        todosArray.push({ id: doc.id, ...doc.data() });
      });
      setTodos(todosArray);
      if (!selectedTodo && todosArray.length > 0) setSelectedTodo(todosArray[0]);
    });

    return unsubscribe;
  }, [user]);

  // Add new todo
  const handleAddTodo = async () => {
    if (newTodo.trim() === "") return;
    await addDoc(collection(db, "todos"), {
      title: newTodo,
      completed: false,
      uid: user.uid,
    });
    setNewTodo("");
  };

  // Toggle todo completed
  const toggleTodo = async (todo) => {
    const todoRef = doc(db, "todos", todo.id);
    await updateDoc(todoRef, { completed: !todo.completed });
  };

  // Delete todo
  const deleteTodo = async (todo) => {
    const todoRef = doc(db, "todos", todo.id);
    await deleteDoc(todoRef);
    if (selectedTodo?.id === todo.id) setSelectedTodo(null);
  };

  // Open modal to edit todo
  const openEditModal = (todo) => {
    setSelectedTodo(todo);
    setEditTodoTitle(todo.title);
    setShowModal(true);
  };

  // Save edited todo
  const saveEditTodo = async () => {
    const todoRef = doc(db, "todos", selectedTodo.id);
    await updateDoc(todoRef, { title: editTodoTitle });
    setShowModal(false);
  };

  // Filtered todos
  const filteredTodos = todos.filter((todo) => {
    if (filter === "all") return true;
    if (filter === "completed") return todo.completed;
    if (filter === "pending") return !todo.completed;
  });

  return (
    <div className="flex flex-col h-screen">
      <Navbar />

      <div className="flex flex-1 bg-gray-100">
        {/* Sidebar */}
        <div className="w-1/4 bg-white p-4 border-r">
          <h2 className="text-xl font-bold mb-4">Todos</h2>

          {/* Filters */}
          <div className="flex gap-2 mb-4">
            <button
              className={`p-1 rounded ${filter === "all" ? "bg-blue-500 text-white" : "bg-gray-200"}`}
              onClick={() => setFilter("all")}
            >
              All
            </button>
            <button
              className={`p-1 rounded ${filter === "completed" ? "bg-blue-500 text-white" : "bg-gray-200"}`}
              onClick={() => setFilter("completed")}
            >
              Completed
            </button>
            <button
              className={`p-1 rounded ${filter === "pending" ? "bg-blue-500 text-white" : "bg-gray-200"}`}
              onClick={() => setFilter("pending")}
            >
              Pending
            </button>
          </div>

          {/* Add todo */}
          <div className="mb-4 flex gap-2">
            <input
              type="text"
              placeholder="New Todo"
              className="flex-1 p-2 border rounded"
              value={newTodo}
              onChange={(e) => setNewTodo(e.target.value)}
            />
            <button
              className="bg-blue-500 text-white px-3 rounded hover:bg-blue-600"
              onClick={handleAddTodo}
            >
              Add
            </button>
          </div>

          {/* Todos list */}
          <ul>
            {filteredTodos.map((todo) => (
              <li
                key={todo.id}
                className={`p-2 cursor-pointer rounded ${
                  selectedTodo?.id === todo.id ? "bg-gray-200" : ""
                } flex justify-between`}
              >
                <span onClick={() => setSelectedTodo(todo)}>
                  {todo.title} {todo.completed ? "✅" : ""}
                </span>
                <button
                  className="text-sm text-yellow-500"
                  onClick={() => openEditModal(todo)}
                >
                  Edit
                </button>
              </li>
            ))}
          </ul>

          <button
            className="mt-4 bg-red-500 text-white p-2 rounded hover:bg-red-600"
            onClick={logout}
          >
            Logout
          </button>
        </div>

        {/* Main Content */}
        <div className="flex-1 p-8">
          {selectedTodo ? (
            <div>
              <h2 className="text-2xl font-bold mb-4">{selectedTodo.title}</h2>
              <div className="flex gap-2">
                <button
                  className="bg-green-500 text-white p-2 rounded hover:bg-green-600"
                  onClick={() => toggleTodo(selectedTodo)}
                >
                  {selectedTodo.completed ? "Mark Pending" : "Mark Completed"}
                </button>
                <button
                  className="bg-red-500 text-white p-2 rounded hover:bg-red-600"
                  onClick={() => deleteTodo(selectedTodo)}
                >
                  Delete
                </button>
              </div>
            </div>
          ) : (
            <p>Select a todo to see details</p>
          )}
        </div>

        {/* Edit Todo Modal */}
        {showModal && (
          <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50">
            <div className="bg-white p-6 rounded shadow-md w-96">
              <h3 className="text-xl font-bold mb-4">Edit Todo</h3>
              <input
                type="text"
                className="w-full p-2 border rounded mb-4"
                value={editTodoTitle}
                onChange={(e) => setEditTodoTitle(e.target.value)}
              />
              <div className="flex justify-end gap-2">
                <button
                  className="bg-gray-300 px-3 py-1 rounded hover:bg-gray-400"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>
                <button
                  className="bg-blue-500 text-white px-3 py-1 rounded hover:bg-blue-600"
                  onClick={saveEditTodo}
                >
                  Save
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}
