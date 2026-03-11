// Book class - represents a single book in the library
// properties: title, author, isIssued (availability), issueDate (when it was borrowed)
// issue() marks the book as taken, returnBook() makes it available again
class Book {
    constructor(title, author) {
        this.title = title;
        this.author = author;
        this.isIssued = false;
        this.issueDate = null;
    }

    issue() {
        if (this.isIssued) return false;
        this.isIssued = true;
        this.issueDate = new Date();
        return true;
    }

    returnBook() {
        this.isIssued = false;
        this.issueDate = null;
    }
}


// Member class (base) - holds member info and borrowed books list
// borrowBook() checks availability and limit before issuing
// returnBook() calculates due date and late fee based on grace period
// encapsulation: borrowedBooks array is only modified through these methods
class Member {
    constructor(name) {
        this.memberName = name;
        this.borrowedBooks = [];
        this.tier = "basic";
    }

    // These methods will be overridden by child classes
    getBorrowLimit() {
        return 2;
    }

    getGracePeriod() {
        return 7;
    }

    calculateLateFee(daysLate) {
        return daysLate * 5;
    }

    borrowBook(book) {
        if (this.borrowedBooks.length >= this.getBorrowLimit()) {
            return "Limit reached! You can only borrow " + this.getBorrowLimit() + " books.";
        }
        if (book.isIssued) {
            return "This book is already issued to someone.";
        }
        book.issue();
        this.borrowedBooks.push(book);
        return "success";
    }

    returnBook(book, returnDate) {
        let idx = this.borrowedBooks.indexOf(book);
        if (idx === -1) {
            return { msg: "This member doesn't have that book." };
        }

        let dueDate = new Date(book.issueDate);
        dueDate.setDate(dueDate.getDate() + this.getGracePeriod());

        let lateDays = 0;
        if (returnDate > dueDate) {
            let diff = returnDate.getTime() - dueDate.getTime();
            lateDays = Math.ceil(diff / (1000 * 60 * 60 * 24));
        }

        let fee = this.calculateLateFee(lateDays);

        book.returnBook();
        this.borrowedBooks.splice(idx, 1);

        return { lateDays: lateDays, fee: fee, dueDate: dueDate };
    }
}


// BasicMember inherits from Member using extends and super()
// overrides: getBorrowLimit(), calculateLateFee(), getGracePeriod()
// basic members get fewer books and pay a higher late fee
class BasicMember extends Member {
    constructor(name) {
        super(name);
        this.tier = "basic";
    }

    getBorrowLimit() {
        return 3;
    }

    getGracePeriod() {
        return 7;
    }

    calculateLateFee(daysLate) {
        return daysLate * 5; // Rs.5 per day
    }
}


// PremiumMember inherits from Member using extends and super()
// overrides: getBorrowLimit(), calculateLateFee(), getGracePeriod()
// premium members get more books, lower fee, and longer grace period
class PremiumMember extends Member {
    constructor(name) {
        super(name);
        this.tier = "premium";
    }

    getBorrowLimit() {
        return 6;
    }

    getGracePeriod() {
        return 14;
    }

    calculateLateFee(daysLate) {
        return daysLate * 2; // Rs.2 per day
    }
}


let books = [];
let members = [];


function switchTab(tabName) {
    let pages = document.querySelectorAll(".tab-page");
    for (let i = 0; i < pages.length; i++) {
        pages[i].classList.remove("active");
    }

    let buttons = document.querySelectorAll(".tab");
    for (let i = 0; i < buttons.length; i++) {
        buttons[i].classList.remove("active");
    }

    document.getElementById(tabName).classList.add("active");
    event.target.classList.add("active");

    if (tabName === "transactions") {
        fillDropdowns();
    }
    if (tabName === "overview") {
        updateStats();
    }
}


document.getElementById("addBookForm").addEventListener("submit", function (e) {
    e.preventDefault();

    let title = document.getElementById("bookTitle").value.trim();
    let author = document.getElementById("bookAuthor").value.trim();

    if (title === "" || author === "") return;

    let newBook = new Book(title, author);
    books.push(newBook);

    alert("Book added: " + title);
    this.reset();
    showBooks();
});


document.getElementById("registerForm").addEventListener("submit", function (e) {
    e.preventDefault();

    let name = document.getElementById("memberName").value.trim();
    let tier = document.getElementById("memberTier").value;

    if (name === "") return;

    let newMember;
    if (tier === "premium") {
        newMember = new PremiumMember(name);
    } else {
        newMember = new BasicMember(name);
    }
    members.push(newMember);

    alert("Member registered: " + name + " (" + tier + ")");
    this.reset();
    showMembers();
});


document.getElementById("issueForm").addEventListener("submit", function (e) {
    e.preventDefault();

    let bookIdx = document.getElementById("issueBook").value;
    let memberIdx = document.getElementById("issueMember").value;

    if (bookIdx === "" || memberIdx === "") {
        alert("Please select a book and a member.");
        return;
    }

    let book = books[parseInt(bookIdx)];
    let member = members[parseInt(memberIdx)];

    let result = member.borrowBook(book);

    if (result === "success") {
        alert(member.memberName + " borrowed \"" + book.title + "\"");
        fillDropdowns();
        showBooks();
        showMembers();
    } else {
        alert(result);
    }
});


document.getElementById("returnForm").addEventListener("submit", function (e) {
    e.preventDefault();

    let memberIdx = document.getElementById("returnMember").value;
    let bookIdx = document.getElementById("returnBook").value;
    let dateVal = document.getElementById("returnDate").value;

    if (memberIdx === "" || bookIdx === "" || dateVal === "") {
        alert("Please fill everything in.");
        return;
    }

    let member = members[parseInt(memberIdx)];
    let book = member.borrowedBooks[parseInt(bookIdx)];
    let returnDate = new Date(dateVal);

    let result = member.returnBook(book, returnDate);

    let feeBox = document.getElementById("feeBox");

    if (result.msg) {
        alert(result.msg);
        return;
    }

    let text = "Book: " + book.title + "\n";
    text += "Due date was: " + result.dueDate.toLocaleDateString() + "\n";

    if (result.lateDays > 0) {
        text += "Days late: " + result.lateDays + "\n";
        text += "Late fee: Rs." + result.fee;
        feeBox.className = "late";
    } else {
        text += "Returned on time. No fee!";
        feeBox.className = "ontime";
    }

    feeBox.textContent = text;
    feeBox.style.display = "block";

    fillDropdowns();
    showBooks();
    showMembers();
});


document.getElementById("returnMember").addEventListener("change", function () {
    let select = document.getElementById("returnBook");
    select.innerHTML = "<option value=''>-- pick a book --</option>";

    let memberIdx = this.value;
    if (memberIdx === "") return;

    let member = members[parseInt(memberIdx)];

    for (let i = 0; i < member.borrowedBooks.length; i++) {
        let b = member.borrowedBooks[i];
        let opt = document.createElement("option");
        opt.value = i;
        opt.textContent = b.title + " by " + b.author;
        select.appendChild(opt);
    }
});


function showBooks() {
    let container = document.getElementById("bookList");
    container.innerHTML = "";

    if (books.length === 0) {
        container.innerHTML = "<p class='nothing'>No books added yet.</p>";
        return;
    }

    for (let i = 0; i < books.length; i++) {
        let bk = books[i];

        let div = document.createElement("div");
        div.className = "entry";

        let info = document.createElement("div");
        info.className = "info";
        info.innerHTML = "<strong>" + bk.title + "</strong><small>by " + bk.author + "</small>";

        let badge = document.createElement("span");
        badge.className = "badge " + (bk.isIssued ? "issued" : "available");
        badge.textContent = bk.isIssued ? "Issued" : "Available";

        div.appendChild(info);
        div.appendChild(badge);
        container.appendChild(div);
    }
}

function showMembers() {
    let container = document.getElementById("memberList");
    container.innerHTML = "";

    if (members.length === 0) {
        container.innerHTML = "<p class='nothing'>No members registered yet.</p>";
        return;
    }

    for (let i = 0; i < members.length; i++) {
        let m = members[i];

        let div = document.createElement("div");
        div.className = "entry";

        let borrowed = "None";
        if (m.borrowedBooks.length > 0) {
            let names = [];
            for (let j = 0; j < m.borrowedBooks.length; j++) {
                names.push(m.borrowedBooks[j].title);
            }
            borrowed = names.join(", ");
        }

        let info = document.createElement("div");
        info.className = "info";
        info.innerHTML = "<strong>" + m.memberName + "</strong>" +
            "<small>Borrowed: " + borrowed +
            " | Limit: " + m.getBorrowLimit() +
            " | Fee: Rs." + (m.calculateLateFee(1)) + "/day</small>";

        let badge = document.createElement("span");
        badge.className = "badge " + m.tier;
        badge.textContent = m.tier;

        div.appendChild(info);
        div.appendChild(badge);
        container.appendChild(div);
    }
}


function fillDropdowns() {
    let issueBookSel = document.getElementById("issueBook");
    issueBookSel.innerHTML = "<option value=''>-- pick a book --</option>";
    for (let i = 0; i < books.length; i++) {
        if (!books[i].isIssued) {
            let opt = document.createElement("option");
            opt.value = i;
            opt.textContent = books[i].title + " by " + books[i].author;
            issueBookSel.appendChild(opt);
        }
    }

    let issueMemberSel = document.getElementById("issueMember");
    issueMemberSel.innerHTML = "<option value=''>-- pick a member --</option>";
    for (let i = 0; i < members.length; i++) {
        let opt = document.createElement("option");
        opt.value = i;
        opt.textContent = members[i].memberName + " (" + members[i].tier + ")";
        issueMemberSel.appendChild(opt);
    }

    let returnMemberSel = document.getElementById("returnMember");
    returnMemberSel.innerHTML = "<option value=''>-- pick a member --</option>";
    for (let i = 0; i < members.length; i++) {
        if (members[i].borrowedBooks.length > 0) {
            let opt = document.createElement("option");
            opt.value = i;
            opt.textContent = members[i].memberName;
            returnMemberSel.appendChild(opt);
        }
    }

    document.getElementById("returnBook").innerHTML = "<option value=''>-- pick a book --</option>";
}


function updateStats() {
    let total = books.length;
    let issuedCount = 0;
    for (let i = 0; i < books.length; i++) {
        if (books[i].isIssued) issuedCount++;
    }

    document.getElementById("sTotal").textContent = total;
    document.getElementById("sAvail").textContent = total - issuedCount;
    document.getElementById("sIssued").textContent = issuedCount;
    document.getElementById("sMembers").textContent = members.length;
}


function clearAll() {
    if (!confirm("Are you sure you want to clear everything?")) return;

    books = [];
    members = [];

    showBooks();
    showMembers();
    updateStats();

    document.getElementById("feeBox").style.display = "none";

    alert("All data has been cleared.");
}
