const header = document.querySelector(".header");

window.addEventListener("scroll", function () {

    if (window.scrollY > 100) {
        header.classList.add("sticky");
    } else {
        header.classList.remove("sticky");
    }

});


// offer bar


const offerBar = document.querySelector(".offer-bar");
const savedExpiry = localStorage.getItem("offerExpiry");

if (savedExpiry && Date.now() < Number(savedExpiry)) {
    offerBar.style.display = "none";
}
offerBar.addEventListener("click", function () {
    offerBar.style.display = "none";


    const expiry = Date.now() + (24 * 60 * 60 * 1000);

    localStorage.setItem("offerExpiry", expiry);
});

// slider
const slides = document.querySelectorAll(".hero-slide");
const dots = document.querySelectorAll(".dot");

let currentSlide = 0;
let sliderInterval;

function showSlide(index) {
    slides.forEach(slide => slide.classList.remove("active"));
    dots.forEach(dot => dot.classList.remove("active"));

    currentSlide = (index + slides.length) % slides.length;

    slides[currentSlide].classList.add("active");
    dots[currentSlide].classList.add("active");
}

function startSlider() {
    clearInterval(sliderInterval);

    sliderInterval = setInterval(() => {
        showSlide(currentSlide + 1);
    }, 5000);
}

// Dot navigation
dots.forEach((dot, index) => {
    dot.addEventListener("click", () => {
        showSlide(index);
        startSlider();
    });
});

// Keyboard navigation
document.addEventListener("keydown", event => {
    if (event.key === "ArrowRight") {
        showSlide(currentSlide + 1);
        startSlider();
    }

    if (event.key === "ArrowLeft") {
        showSlide(currentSlide - 1);
        startSlider();
    }
});

showSlide(0);
startSlider();


// accordion
const accordionItems = document.querySelectorAll(".accordion-item");

accordionItems.forEach( (item) => {

    const button = item.querySelector(".accordion-header");

    button.addEventListener("click", function () {

        accordionItems.forEach(function (otherItem) {

            otherItem.classList.remove("active");

            otherItem.querySelector(".accordion-header")
                .setAttribute("aria-expanded", "false");

        });

        item.classList.add("active");

    

    });

});



// meals selection
function setupSelectAll(groupName, switchId) {
    const checkboxes = document.querySelectorAll(
        `input[name="${groupName}"]`
    );

    const selectAllSwitch = document.querySelector(`#${switchId}`);

    function updateSwitch() {
        const allChecked = [...checkboxes].every(box => box.checked);
        selectAllSwitch.checked = allChecked;
    }

    selectAllSwitch.addEventListener("change", function () {
        checkboxes.forEach(box => {
            box.checked = selectAllSwitch.checked;
        });
    });

    checkboxes.forEach(box => {
        box.addEventListener("change", updateSwitch);
    });

    updateSwitch();
}

setupSelectAll("meals", "allMeals");
setupSelectAll("days", "allDays");
setupSelectAll("protein", "allProteins");





const mealPrices = {
    breakfast: 18,
    brunch: 22,
    lunch: 28,
    "afternoon snack": 12,
    "evening snack": 12,
    dinner: 28
};


const proteinPrices = {
    beef: 5,
    fish: 4,
    chicken: 0,
    "plant-based": 0,
    plant: 0
};


function formatAED(amount) {
    return "AED " + amount.toLocaleString("en-AE", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

function calculatePrice() {

  
    const selectedMeals = document.querySelectorAll(
        'input[name="meals"]:checked'
    );

    let mealTotal = 0;

    selectedMeals.forEach(meal => {
        const mealName = meal.value.toLowerCase().trim();
        mealTotal += mealPrices[mealName] || 0;
    });

    const selectedProteins = document.querySelectorAll(
        'input[name="protein"]:checked'
    );

    let proteinSurcharge = 0;

    selectedProteins.forEach(protein => {
        const proteinName = protein.value.toLowerCase().trim();

        proteinSurcharge = Math.max(
            proteinSurcharge,
            proteinPrices[proteinName] || 0
        );
    });

 
    const selectedDays = document.querySelectorAll(
        'input[name="days"]:checked'
    ).length;

  
    const weeklyPlan = (mealTotal + proteinSurcharge) * selectedDays;


    const deliveryFee = selectedDays > 0 ? 29 : 0;

  
    const couponApplied =
        localStorage.getItem("couponApplied") === "true";

    const discount = couponApplied && selectedDays > 0 ? 10 : 0;

   
    const taxableAmount = weeklyPlan + deliveryFee - discount;
    const vat = taxableAmount * 0.10;

    const total = taxableAmount + vat;

  
    document.querySelector("#weeklyPrice").textContent =
        formatAED(weeklyPlan);

    document.querySelector("#deliveryPrice").textContent =
        formatAED(deliveryFee);

    document.querySelector("#discountPrice").textContent =
        "- " + formatAED(discount);

    document.querySelector("#vatPrice").textContent =
        formatAED(vat);

    document.querySelector("#totalPrice").textContent =
        formatAED(total);
}


document.querySelectorAll(
    'input[name="meals"], input[name="days"], input[name="protein"]'
).forEach(input => {
    input.addEventListener("change", calculatePrice);
});


calculatePrice();





// login modal
const loginModal = document.querySelector("#loginModal");
const loginButton = document.querySelector(".login-btn");
const loginClose = document.querySelector("#loginClose");

const loginForm = document.querySelector("#loginForm");
const loginEmail = document.querySelector("#loginEmail");
const loginPassword = document.querySelector("#loginPassword");
const togglePassword = document.querySelector("#togglePassword");


loginButton.addEventListener("click", function () {
    loginModal.hidden = false;
});


function closeLoginModal() {
    loginModal.hidden = true;
}

loginClose.addEventListener("click", closeLoginModal);


loginModal.addEventListener("click", function (event) {
    if (event.target === loginModal) {
        closeLoginModal();
    }
});


document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && !loginModal.hidden) {
        closeLoginModal();
    }
});


togglePassword.addEventListener("click", function () {
    const isPassword = loginPassword.type === "password";

    loginPassword.type = isPassword ? "text" : "password";
    togglePassword.textContent = isPassword ? "Hide" : "Show";
    
});


loginForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const email = loginEmail.value.trim();
    const password = loginPassword.value;

    const emailError = loginEmail.parentElement.querySelector(".login-error");
    const passwordError = document.querySelector("#loginPasswordError");


    let valid = true;

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const passwordPattern = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;

    if (!emailPattern.test(email)) {
        emailError.textContent = "Enter a valid email address.";
        valid = false;
    }

    if (!passwordPattern.test(password)) {
        passwordError.textContent =
            "Minimum 8 characters, including 1 letter and 1 number.";
       
        valid = false;
    }

    if (!valid) {
        return;
    }

    alert("Login form validated successfully!");

});