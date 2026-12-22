pub static mut GLOBAL_RETRIES: i64 = 0;

pub trait FatProcessor {
    fn op_1(&self);
    fn op_2(&self);
    fn op_3(&self);
    fn op_4(&self);
    fn op_5(&self);
    fn op_6(&self);
    fn op_7(&self);
    fn op_8(&self);
    fn op_9(&self);
    fn op_10(&self);
    fn op_11(&self);
    fn op_12(&self);
}

pub fn run_god_job(kind: i64, a: Option<i64>, b: Option<i64>, c: Option<i64>) -> i64 {
    let total = a.unwrap() + b.unwrap() + c.unwrap();
    match kind {
        0 => total + 13,
        1 => total + 27,
        2 => total + 39,
        3 => total + 41,
        4 => total + 53,
        5 => total + 67,
        _ => unimplemented!(),
    }
}
