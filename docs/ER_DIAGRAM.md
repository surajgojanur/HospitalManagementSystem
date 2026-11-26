# Database ER diagram

```mermaid
erDiagram
    USER ||--o| DOCTOR : "staff account"
    PATIENT ||--o{ APPOINTMENT : books
    DOCTOR ||--o{ APPOINTMENT : attends
    APPOINTMENT ||--o| PRESCRIPTION : records
    PRESCRIPTION ||--|{ PRESCRIPTION_ITEM : contains
    APPOINTMENT ||--o| INVOICE : bills

    USER {
        string id PK
        string name
        string email UK
        string passwordHash
        Role role
        datetime createdAt
    }
    DOCTOR {
        string id PK
        string userId FK, UK
        string specialization
        int consultationFeePaise
        datetime createdAt
    }
    PATIENT {
        string id PK
        string name
        date dateOfBirth
        string phone
        string email
        string address
        datetime createdAt
        datetime updatedAt
    }
    APPOINTMENT {
        string id PK
        string patientId FK
        string doctorId FK
        datetime scheduledAt
        string reason
        AppointmentStatus status
        string bookingKey UK
        datetime createdAt
        datetime updatedAt
    }
    PRESCRIPTION {
        string id PK
        string appointmentId FK, UK
        string diagnosisOrNotes
        datetime createdAt
        datetime updatedAt
    }
    PRESCRIPTION_ITEM {
        string id PK
        string prescriptionId FK
        string medicineName
        string dosage
        string frequency
        string duration
        string instructions
    }
    INVOICE {
        string id PK
        string appointmentId FK, UK
        int amountPaise
        InvoiceStatus status
        datetime createdAt
        datetime paidAt
    }
```

**PK** identifies a row. **FK** points to a valid row in the parent table. **UK** means values are unique. Patient email and address, appointment reason, medicine instructions, invoice paid time and the booking key may be null under their respective rules.

A Doctor references one User, so the doctor’s name is stored once. Many Appointments may reference the same Patient or Doctor. Prescription and Invoice have unique appointment foreign keys. An invoice can reach the patient and doctor through that appointment. This is normalization because each fact has a clear home and changing a patient’s name needs one update.

PrescriptionItem has its own table so dosage, frequency, duration and instructions stay attached to the correct medicine. A server action saves one to five items in a transaction with the prescription.

Every scheduled or completed Appointment has a unique key combining the doctor ID and UTC start time. The database rejects a second active booking at that key. Cancelling clears the key while retaining the original date and record. PostgreSQL allows multiple nulls in a unique column.
