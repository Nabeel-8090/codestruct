#include <stdexcept>

class BaseEntity {
public:
    virtual int update() { return 1; }
    virtual void save() {}
};

class MegaGameEngine : public BaseEntity {
public:
    MegaGameEngine() {
        db_ = new SqlDatabase();
        audio_ = new AudioEngine();
    }

    void save() override { throw std::logic_error("Not implemented"); }

    int runCommand(int kind, int val, Player* p) {
        auto host = db_->pool->primary->conn->host;
        auto city = p->profile->home->address->city;
        (void)host; (void)city;
        if (dynamic_cast<MegaGameEngine*>(this)) {
            switch (kind) {
                case 0: return val + 11;
                case 1: return val + 22;
                case 2: return val + 33;
                case 3: return val + 44;
                case 4: return val + 55;
                case 5: return val + 66;
                case 6: return val + 77;
                default: return 0;
            }
        }
        return 0;
    }

private:
    SqlDatabase* db_;
    AudioEngine* audio_;
};
