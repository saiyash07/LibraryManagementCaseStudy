# Library Management Core System (OOP-Based)

## Overview
This project implements a **Library Management Core System** using **JavaScript and Object-Oriented Programming (OOP)**.

The system models real-world library operations including book issuance, returns, late fee calculation, and member tier-based privileges.

## Features
- Add books to the library
- Register library members
- Issue books to members
- Return books
- Calculate late fees
- Member tier privileges (Basic & Premium)

## Technologies Used
- HTML
- CSS
- JavaScript (ES6 OOP)
- DOM Manipulation

## OOP Concepts Implemented
- Classes and Constructors
- Inheritance using `extends`
- Method Overriding
- Encapsulation
- Polymorphism

## System Classes

### Book Class
Properties:
- title
- author
- isIssued

Methods:
- issue()
- returnBook()

### Member Class
Properties:
- memberName
- borrowedBooks

Methods:
- borrowBook(book)
- returnBook(book)

### Member Tiers

#### Basic Member
- Limited number of borrowed books
- Higher late fee

#### Premium Member
- Higher borrowing limit
- Lower late fee or grace period

## Workflow
1. Add book to library
2. Register member
3. Check book availability
4. Issue book
5. Track issue date and due date
6. Return book
7. Calculate late fee if applicable

## Example Output
- Display book status (Available / Issued)
- Show member borrowing details
- Show calculated late fees

## Learning Outcomes
- Applying **Object-Oriented Programming in JavaScript**
- Implementing **class hierarchy and inheritance**
- Managing application state using objects
- Dynamic UI updates using **DOM manipulation**

## Author
Saiyash Poojari  
B.Tech CSE  
ITM Skills University
