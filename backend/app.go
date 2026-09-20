package main

import (
	"log"
	"net/http"
)

type App struct {
	mux *http.ServeMux
}

func newApp() *App {
	mux := &http.ServeMux{}
	return &App{
		mux: mux,
	}
}

func corsMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "*")
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")
		if r.Method == "OPTIONS" {
			w.WriteHeader(http.StatusOK)
			return
		}
		next.ServeHTTP(w, r)
	})
}

func (a App) Run() error {
	a.RegisterRoutes()
	log.Printf("Sever running in port 3000")
	handler := corsMiddleware(a.mux)
	return http.ListenAndServe(":3000", handler)
}

func checkHealth(w http.ResponseWriter, r *http.Request) {
	w.Write([]byte("Server is alive"))
}

func (a App) RegisterRoutes() {
	a.mux.HandleFunc("/health", checkHealth)

	manager := NewRoomManager()

	a.mux.HandleFunc("/rooms", manager.getAllRoom)
	a.mux.HandleFunc("/rooms/{username}", manager.createRoom)
	a.mux.HandleFunc("/rooms/join", manager.joinRoom)
}
