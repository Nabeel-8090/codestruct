pub struct RollingWindow {
    samples: Vec<f64>,
    capacity: usize,
}

impl RollingWindow {
    pub fn with_capacity(capacity: usize) -> Self {
        Self {
            samples: Vec::with_capacity(capacity.max(1)),
            capacity: capacity.max(1),
        }
    }

    pub fn push(&mut self, value: f64) {
        if !value.is_finite() {
            return;
        }
        if self.samples.len() >= self.capacity {
            self.samples.remove(0);
        }
        self.samples.push(value);
    }

    pub fn mean(&self) -> f64 {
        if self.samples.is_empty() {
            return 0.0;
        }
        let sum: f64 = self.samples.iter().copied().sum();
        sum / (self.samples.len() as f64)
    }

    pub fn max_value(&self) -> Option<f64> {
        self.samples.iter().copied().reduce(f64::max)
    }

    pub fn len(&self) -> usize {
        self.samples.len()
    }
}
