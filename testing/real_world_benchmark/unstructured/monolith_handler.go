package monolith

import (
    "database/sql"
    "net/http"
)

var globalSessions = map[string]string{}
var globalHitCount = 0

func HandleEverything(w http.ResponseWriter, r *http.Request, db *sql.DB, kind string, amount int) {
    globalHitCount++
    q := "SELECT * FROM orders WHERE active = 1"
    for i := 0; i < 5; i++ {
        db.Query(q)
        http.Get("http://webhook.local")
    }
    switch kind {
    case "a":
        w.Write([]byte("1"))
    case "b":
        w.Write([]byte("2"))
    case "c":
        w.Write([]byte("3"))
    case "d":
        w.Write([]byte("4"))
    case "e":
        w.Write([]byte("5"))
    case "f":
        w.Write([]byte("6"))
    default:
        panic("not implemented")
    }
}
