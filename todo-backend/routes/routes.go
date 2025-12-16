package routes

import (
	"todo-backend/app_handlers"

	"github.com/gorilla/mux"
)

func RegisterRoutes(r *mux.Router) {
	r.HandleFunc("/todos", app_handlers.CreateTodo).Methods("POST")
	r.HandleFunc("/todos", app_handlers.GetTodos).Methods("GET")
	r.HandleFunc("/todos/{id}", app_handlers.GetTodo).Methods("GET")
	r.HandleFunc("/todos/{id}", app_handlers.UpdateTodo).Methods("PUT")
	r.HandleFunc("/todos/{id}", app_handlers.DeleteTodo).Methods("DELETE")
}
