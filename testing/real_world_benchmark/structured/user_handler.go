package users

type UserRepo interface {
    FindByID(id string) (string, error)
}

type UserHandler struct {
    repo UserRepo
}

func NewUserHandler(repo UserRepo) *UserHandler {
    return &UserHandler{repo: repo}
}

func (h *UserHandler) GetName(id string) (string, error) {
    if id == "" {
        return "", nil
    }
    return h.repo.FindByID(id)
}
