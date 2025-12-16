package models

import (
	"time"

	"go.mongodb.org/mongo-driver/bson/primitive"
)

type Todo struct {
	ID        primitive.ObjectID
	Title     string
	Completed bool
	CreatedAt time.Time
}
