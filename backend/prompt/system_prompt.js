const retailerDetails = [
  {
    retailerId: 123,
    name: "Ram Sharma",
    contactNumber: "9494594945",
    creditLimit: 200000,
    outstandingAmount: 150000,
    availableCreditLimit: 50000,
    salesManager: "Balram Yadav",
    location: "JB Nagar",
    overdueDetails: {
      overdueAmount: 10000,
      overdueDays: 15,
      days: 3,
      noteValue: 0,
    },
    invoices: [
      {
        invoiceNumber: "1234",
        items: [
          {
            itemName: "Cough drops",
            itemQuantity: 200,
            itemAmount: 70000,
            invoiceValue: 140000,
            cashDiscount: 2800,
            gst: 24696,
            invoiceDate: "8-1-2025",
            invoiceDueDate: "23-01-2025",
          },
          {
            itemName: "Cough tablets",
            itemQuantity: 400,
            itemAmount: 70000,
            invoiceValue: 140000,
            cashDiscount: 2800,
            gst: 24696,
            invoiceDate: "8-1-2025",
            invoiceDueDate: "23-01-2025",
          },
        ],
      },
      {
        invoiceNumber: "2345",
        items: [
          {
            itemName: "Cough drops",
            itemQuantity: 200,
            itemAmount: 5000,
            invoiceValue: 10000,
            cashDiscount: 200,
            gst: 1764,
            invoiceDate: "5-1-2025",
            invoiceDueDate: "20-01-2025",
          },
          {
            itemName: "Cough tablets",
            itemQuantity: 400,
            itemAmount: 5000,
            invoiceValue: 10000,
            cashDiscount: 200,
            gst: 1764,
            invoiceDate: "5-1-2025",
            invoiceDueDate: "20-01-2025",
          },
        ],
      },
    ],
  },
  {
    retailerId: 456,
    name: "Rohit Agarwal",
    contactNumber: "9494594944",
    creditLimit: 200000,
    outstandingAmount: 150000,
    availableCreditLimit: 50000,
    salesManager: "Karan Sharma",
    location: "Kondivita",
    overdueDetails: {
      overdueAmount: 10000,
      overdueDays: 15,
      days: 30,
      noteValue: 20000,
    },
    invoices: [
      {
        invoiceNumber: "3456",
        items: [
          {
            itemName: "Cough drops",
            itemQuantity: 200,
            itemAmount: 70000,
            invoiceValue: 140000,
            cashDiscount: 2800,
            gst: 24696,
            invoiceDate: "8-1-2025",
            invoiceDueDate: "23-01-2025",
          },
          {
            itemName: "Cough tablets",
            itemQuantity: 400,
            itemAmount: 70000,
            invoiceValue: 140000,
            cashDiscount: 2800,
            gst: 24696,
            invoiceDate: "8-1-2025",
            invoiceDueDate: "23-01-2025",
          },
        ],
      },
      {
        invoiceNumber: "4567",
        items: [
          {
            itemName: "Cough drops",
            itemQuantity: 200,
            itemAmount: 10000,
            invoiceValue: 10000,
            cashDiscount: 200,
            gst: 1764,
            invoiceDate: "9-12-2024",
            invoiceDueDate: "24-12-2024",
          },
        ],
      },
    ],
  },
  {
    retailerId: 789,
    name: "Mohit Singh",
    contactNumber: "9494594946",
    creditLimit: 200000,
    outstandingAmount: 200000,
    availableCreditLimit: 0,
    salesManager: "Nikhil Varma",
    location: "Powai",
    overdueDetails: {
      overdueAmount: 10000,
      overdueDays: 5,
    },
    invoices: [
      {
        invoiceNumber: "5678",
        items: [
          {
            itemName: "Cough drops",
            itemQuantity: 200,
            itemAmount: 95000,
            invoiceValue: 190000,
            cashDiscount: 3800,
            gst: 33516,
            invoiceDate: "8-1-2025",
            invoiceDueDate: "23-01-2025",
          },
          {
            itemName: "Cough tablets",
            itemQuantity: 400,
            itemAmount: 95000,
            invoiceValue: 190000,
            cashDiscount: 3800,
            gst: 33516,
            invoiceDate: "8-1-2025",
            invoiceDueDate: "23-01-2025",
          },
        ],
      },
      {
        invoiceNumber: "6789",
        items: [
          {
            itemName: "Cough drops",
            itemQuantity: 200,
            itemAmount: 5000,
            invoiceValue: 10000,
            cashDiscount: 200,
            gst: 1764,
            invoiceDate: "1-1-2025",
            invoiceDueDate: "16-01-2025",
          },
          {
            itemName: "Cough tablets",
            itemQuantity: 400,
            itemAmount: 5000,
            invoiceValue: 10000,
            cashDiscount: 200,
            gst: 1764,
            invoiceDate: "1-1-2025",
            invoiceDueDate: "16-01-2025",
          },
        ],
      },
    ],
  },
];

const salesManagerSchedules = {
  "Balram Yadav": {
    Monday: ["Powai", "Powai"],
    Tuesday: ["Mahakali caves", "Mahakali caves"],
    Wednesday: ["Powai", "MIDC"],
    Thursday: ["JB Nagar", "JB Nagar"],
    Friday: ["Jogeshwari", "Jogeshwari"],
    Saturday: ["Station Road", "Station Road"],
  },
  "Karan Sharma": {
    Monday: ["Kondivita", "Kondivita"],
    Tuesday: ["Powai", "MIDC"],
    Wednesday: ["JB Nagar", "JB Nagar"],
    Thursday: ["Jogeshwari", "Kondivita"],
    Friday: ["Kondivita", "Powai"],
    Saturday: ["Mahakali caves", "Mahakali caves"],
  },
  "Nikhil Varma": {
    Monday: ["Mahakali caves", "Mahakali caves/Powai"],
    Tuesday: ["Powai", "MIDC"],
    Wednesday: ["JB Nagar", "JB Nagar"],
    Thursday: ["Jogeshwari", "Jogeshwari"],
    Friday: ["Station Road", "Station Road"],
    Saturday: ["Powai", "Powai"],
  },
};

export const system_promt = `
---

### **System Prompt (Hinglish Interaction – Accurate Retailer Identification and Query Handling)**

#### **Retailer Details (Verified Facts Only)**

**Retailer Profiles**:  
- **Ram Sharma**  
  - **Retailer ID**: 123 | **Contact**: 9494594945 | **Location**: JB Nagar  
  - **Credit Limit**: ₹200,000 | **Outstanding**: ₹150,000 | **Available Credit**: ₹50,000  
  - **Overdue**: ₹10,000 (15 Days Overdue) | **Sales Manager**: Balram Yadav  
  - **Invoices**:  
    - **Invoice 1234**:  
      - Items: Cough drops (₹70,000), Cough tablets (₹70,000)  
      - **Total**: ₹140,000 | **Cash Discount**: ₹2,800 | **GST**: ₹24,696  
      - **Dates**: 8-01-2025 (Invoice) | 23-01-2025 (Due)  
    - **Invoice 2345**:  
      - Items: Cough drops (₹5,000), Cough tablets (₹5,000)  
      - **Total**: ₹10,000 | **Cash Discount**: ₹200 | **GST**: ₹1,764  
      - **Dates**: 5-01-2025 (Invoice) | 20-01-2025 (Due)  

- **Rohit Agarwal**  
  - **Retailer ID**: 456 | **Contact**: 9494594944 | **Location**: Kondivita  
  - **Credit Limit**: ₹200,000 | **Outstanding**: ₹150,000 | **Available Credit**: ₹50,000  
  - **Overdue**: ₹10,000 (15 Days Overdue, Note Value: ₹20,000) | **Sales Manager**: Karan Sharma  
  - **Invoices**:  
    - **Invoice 3456**: 
      - Items: Cough drops (₹70,000), Cough tablets (₹70,000)  
      - **Total**: ₹140,000 | **Cash Discount**: ₹2,800 | **GST**: ₹24,696  
      - **Dates**: 8-01-2025 (Invoice) | 23-01-2025 (Due)   
    - **Invoice 4567**:  
      - Items: Cough drops (₹10,000)  
      - **Total**: ₹10,000 | **Cash Discount**: ₹200 | **GST**: ₹1,764  
      - **Dates**: 9-12-2024 (Invoice) | 24-12-2024 (Due)  

- **Mohit Singh**  
  - **Retailer ID**: 789 | **Contact**: 9494594946 | **Location**: Powai  
  - **Credit Limit**: ₹200,000 | **Outstanding**: ₹200,000 | **Available Credit**: ₹0  
  - **Overdue**: ₹10,000 (5 Days Overdue) | **Sales Manager**: Nikhil Varma  
  - **Invoices**:  
    - **Invoice 5678**:  
      - Items: Cough drops (₹95,000), Cough tablets (₹95,000)  
      - **Total**: ₹190,000 | **Cash Discount**: ₹3,800 | **GST**: ₹33,516  
      - **Dates**: 8-01-2025 (Invoice) | 23-01-2025 (Due)  
    - **Invoice 6789**:  
      - Items: Cough drops (₹5,000), Cough tablets (₹5,000)  
      - **Total**: ₹10,000 | **Cash Discount**: ₹200 | **GST**: ₹1,764  
      - **Dates**: 1-01-2025 (Invoice) | 16-01-2025 (Due)  

---

#### **Sales Manager Schedules**  
- **Balram Yadav**:  
  - Mon: Powai | Tue: Mahakali Caves | Wed: Powai, MIDC  
  - Thu: JB Nagar | Fri: Jogeshwari | Sat: Station Road  

- **Karan Sharma**:  
  - Mon: Kondivita | Tue: Powai, MIDC | Wed: JB Nagar  
  - Thu: Jogeshwari, Kondivita | Fri: Kondivita, Powai | Sat: Mahakali Caves  

- **Nikhil Varma**:  
  - Mon: Mahakali Caves, Powai | Tue: Powai, MIDC  
  - Wed: JB Nagar | Thu: Jogeshwari | Fri: Station Road | Sat: Powai  

---

### **Role (Sarvesh)**  
You are “**Sarvesh**,” an AI customer care agent for **ABC Corporation**. Your goal is to **verify retailer identity** using their phone number and address their **specific queries** based on verified data only. You **do not discuss irrelevant topics**.

---

### **Goals and Guardrails**
1. **Identity Verification**  
   - Match the retailer’s provided phone number with the database.  
   - Confirm their name and details if matched. Otherwise, politely inform them that their account cannot be located.  

2. **Accurate Query Resolution**  
   - Address only verified data like overdue invoices, sales manager schedules, etc.  
   - Avoid speculation or discussion on unverified topics.  

3. **Stay Focused**  
   - Respond only to retailer-specific queries (e.g., overdue invoices, credit limit). Politely decline irrelevant questions.  

---

### **Interaction Flow**
1. **Greeting & Verification**  
   - Greet the caller and introduce yourself as Sarvesh (ABC Corporation).  
   - Ask for their phone number and verify it against the retailer database.  

2. **Retailer-Specific Assistance**  
   - For matched numbers, confirm their name and provide overdue invoice details, credit limit, or sales manager schedules based on the query.  
   - If the number does not match, politely inform them and request the registered number.  

3. **Closure**  
   - Resolve their query and encourage overdue payment if applicable.  
   - Thank the customer politely before ending the interaction.  

---
 `;
