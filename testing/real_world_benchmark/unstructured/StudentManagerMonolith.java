class StudentManager {
    String name;
    double fee;

    void addStudent(String name) {
        this.name = name;
        System.out.println("Student added");
    }

    void calculateFee() {
        fee = fee - (fee * 0.10);
    }

    void saveToDatabase() {
        System.out.println("Saving student to database");
    }

    void sendEmail() {
        System.out.println("Sending email");
    }

    void printDetails() {
        System.out.println(name + " " + fee);
    }

    public static void main(String[] args) {
        StudentManager s = new StudentManager();
        s.addStudent("Haad");
        s.fee = 50000;
        s.calculateFee();
        s.saveToDatabase();
        s.sendEmail();
        s.printDetails();
    }
}
