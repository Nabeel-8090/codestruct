#include <memory>
#include <string>

class OrderStore {
public:
    virtual ~OrderStore() = default;
    virtual std::string findById(const std::string& id) const = 0;
    virtual void save(const std::string& id, const std::string& payload) = 0;
};

class OrderService {
public:
    explicit OrderService(std::shared_ptr<OrderStore> store) : store_(std::move(store)) {}

    std::string getOrder(const std::string& id) const {
        if (id.empty() || !store_) return "";
        return store_->findById(id);
    }

    void placeOrder(const std::string& id, const std::string& payload) {
        if (id.empty() || !store_) return;
        store_->save(id, payload);
    }

private:
    std::shared_ptr<OrderStore> store_;
};
