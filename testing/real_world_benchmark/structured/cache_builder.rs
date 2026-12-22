pub struct CacheConfig {
    pub ttl_seconds: u64,
    pub max_entries: usize,
    pub prefix: String,
}

pub struct CacheConfigBuilder {
    ttl_seconds: u64,
    max_entries: usize,
    prefix: String,
}

impl CacheConfigBuilder {
    pub fn new() -> Self {
        Self { ttl_seconds: 60, max_entries: 1000, prefix: String::from("app") }
    }

    pub fn ttl(mut self, seconds: u64) -> Self {
        self.ttl_seconds = seconds;
        self
    }

    pub fn max_entries(mut self, limit: usize) -> Self {
        self.max_entries = limit;
        self
    }

    pub fn build(self) -> CacheConfig {
        CacheConfig {
            ttl_seconds: self.ttl_seconds,
            max_entries: self.max_entries,
            prefix: self.prefix,
        }
    }
}
