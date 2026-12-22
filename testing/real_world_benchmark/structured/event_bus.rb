class EventBus
  def initialize
    @subscribers = []
  end

  def subscribe(handler)
    @subscribers << handler
  end

  def unsubscribe(handler)
    @subscribers.delete(handler)
  end

  def emit(event)
    @subscribers.each { |handler| handler.call(event) }
  end
end
