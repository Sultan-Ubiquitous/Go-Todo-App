package main

import (
	"log"
	"net/http"

	"todo-backend/app_handlers"
	"todo-backend/config"
	"todo-backend/routes"

	"github.com/gorilla/handlers"
	"github.com/gorilla/mux"
	"github.com/joho/godotenv"
)

func main() {
	godotenv.Load()
	config.ConnectDB()
	app_handlers.InitTodoCollection()

	r := mux.NewRouter()
	routes.RegisterRoutes(r)

	cors := handlers.CORS(
		handlers.AllowedOrigins([]string{"http://localhost:3000", "http://localhost:5173"}),
		handlers.AllowedMethods([]string{"GET", "POST", "PUT", "DELETE", "OPTIONS"}),
		handlers.AllowedHeaders([]string{"Content-Type", "Authorization"}),
		handlers.AllowCredentials(),
	)

	log.Println("Server Running on :8000")
	log.Fatal(http.ListenAndServe(":8000", cors(r)))
}
