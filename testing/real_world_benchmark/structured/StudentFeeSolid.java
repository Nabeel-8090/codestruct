interface FeeCalculator {
    double calculate(double fee);
}

class RegularFee implements FeeCalculator {
    public double calculate(double fee) {
        return fee - (fee * 0.10);
    }
}

class Student {
    String name;
    double fee;

    Student(String name, double fee) {
        this.name = name;
        this.fee = fee;
    }
}

class StudentDatabase {
    void save(Student s) {
        System.out.println("Student saved");
    }
}

class EmailService {
    void sendEmail(Student s) {
        System.out.println("Email sent to " + s.name);
    }
}

class StudentManager {
    FeeCalculator calculator;

    StudentManager(FeeCalculator calculator) {
        this.calculator = calculator;
    }

    void process(Student s) {
        s.fee = calculator.calculate(s.fee);
        StudentDatabase db = new StudentDatabase();
        db.save(s);
        EmailService email = new EmailService();
        email.sendEmail(s);
        System.out.println(s.name + " " + s.fee);
    }
}

public class Main {
    public static void main(String[] args) {
        Student s = new Student("Haad", 50000);
        FeeCalculator f = new RegularFee();
        StudentManager manager = new StudentManager(f);
        manager.process(s);
    }
}
