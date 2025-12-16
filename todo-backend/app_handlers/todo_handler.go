package app_handlers

import (
	"context"
	"encoding/json"
	"net/http"
	"time"

	"todo-backend/config"
	"todo-backend/models"

	"github.com/gorilla/mux"
	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/bson/primitive"
	"go.mongodb.org/mongo-driver/mongo"
)

var collections *mongo.Collection

func InitTodoCollection() {
	collections = config.DB.Collection("todos")
}

func CreateTodo(w http.ResponseWriter, r *http.Request) {

	var todo models.Todo
	json.NewDecoder(r.Body).Decode(&todo)
	todo.ID = primitive.NewObjectID()
	todo.CreatedAt = time.Now()

	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	collections.InsertOne(ctx, todo)
	json.NewEncoder(w).Encode(todo)

}

func GetTodos(w http.ResponseWriter, r *http.Request) {
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	cursor, err := collections.Find(ctx, bson.M{})

	if err != nil {
		http.Error(w, "Failed to fetch todos", http.StatusInternalServerError)
		return
	}
	defer cursor.Close(ctx)

	var todos []models.Todo
	cursor.All(ctx, &todos)

	json.NewEncoder(w).Encode(todos)
}

func GetTodo(w http.ResponseWriter, r *http.Request) {
	id := mux.Vars(r)["id"]
	objID, err := primitive.ObjectIDFromHex(id)

	if err != nil {
		http.Error(w, "Failed to fetch todo", http.StatusInternalServerError)
		return
	}

	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	var todo models.Todo
	collections.FindOne(ctx, bson.M{"_id": objID}).Decode(&todo)

	json.NewEncoder(w).Encode(todo)
}

func UpdateTodo(w http.ResponseWriter, r *http.Request) {
	id := mux.Vars(r)["id"]

	objID, _ := primitive.ObjectIDFromHex(id)

	var update models.Todo
	json.NewDecoder(r.Body).Decode(&update)

	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	collections.UpdateOne(ctx,
		bson.M{"_id": objID},
		bson.M{"$set": bson.M{
			"title":     update.Title,
			"completed": update.Completed,
		}},
	)

	w.WriteHeader(http.StatusOK)
}

func DeleteTodo(w http.ResponseWriter, r *http.Request) {
	id := mux.Vars(r)["id"]
	objID, _ := primitive.ObjectIDFromHex(id)

	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	collections.DeleteOne(ctx, bson.M{"_id": objID})
	w.WriteHeader(http.StatusNoContent)
}
