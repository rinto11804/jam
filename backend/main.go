package main

import "log"

func main() {
	app := newApp()
	if err := app.Run(); err != nil {
		log.Fatal("Failed to run the app")
	}
}
