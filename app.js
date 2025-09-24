// Bike data with exact pricing from requirements
const bikeData = {
  "honda_activa": {
    "id": "honda_activa",
    "name": "Honda Activa",
    "type": "Scooter",
    "engine": "110cc",
    "mileage": "40-60 km/l",
    "pricing": {
      "weekday_hourly": 50,
      "weekday_daily": 400,
      "sunday_special": 500,
      "saturday_premium": 600
    }
  },
  "tvs_radeon": {
    "id": "tvs_radeon",
    "name": "TVS Radeon", 
    "type": "Bike",
    "engine": "110cc",
    "mileage": "65-70 km/l",
    "pricing": {
      "weekday_hourly": 60,
      "weekday_daily": 500,
      "sunday_special": 600,
      "saturday_premium": 700
    }
  },
  "passion_pro": {
    "id": "passion_pro",
    "name": "Passion Pro",
    "type": "Bike", 
    "engine": "100cc",
    "mileage": "65-70 km/l",
    "pricing": {
      "weekday_hourly": 60,
      "weekday_daily": 500,
      "sunday_special": 600,
      "saturday_premium": 700
    }
  },
  "ev_scooty": {
    "id": "ev_scooty",
    "name": "EV Scooty",
    "type": "Electric Scooter",
    "engine": "Electric Motor",
    "mileage": "50 km range",
    "special": true,
    "eco_friendly": true,
    "ev_pricing": true,
    "pricing": {
      "hourly_rate": 100,
      "twelve_hour_package": 1000
    }
  }
};

// Business data
const businessData = {
  name: "Apple Bike Rental Service",
  phone: "6380402159",
  email: "applerentalservice@gmail.com",
  address: "Chennai, near Saveetha University",
  tagline: "Rent. Ride. Own the Experience.",
  googleFormUrl: "https://docs.google.com/forms/d/e/1FAIpQLSeQrBgW4d0pmtgyFBoZ5wmuY_0lwOmLuxlUxNor84CGz0CVog/viewform?usp=dialog"
};

// Global variables
let selectedBike = null;
let calculatedPrice = 0;

// DOM elements
let modal, modalOverlay, closeModalBtn, cancelBookingBtn, proceedToBookingBtn;
let selectedBikeName, selectBikeBtns;
let pickupDateInput, pickupTimeInput, returnDateInput, returnTimeInput, totalPriceElement;
let evPricingNote, priceBreakdown;

// Initialize app
document.addEventListener('DOMContentLoaded', function() {
    console.log('Apple Bike Rental Service - Loading...');
    initializeApp();
});

function initializeApp() {
    // Initialize DOM elements
    modal = document.getElementById('calculatorModal');
    modalOverlay = document.querySelector('.modal-overlay');
    closeModalBtn = document.getElementById('closeModal');
    cancelBookingBtn = document.getElementById('cancelBooking');
    proceedToBookingBtn = document.getElementById('proceedToBooking');
    selectedBikeName = document.getElementById('selectedBikeName');
    selectBikeBtns = document.querySelectorAll('.select-btn');
    
    pickupDateInput = document.getElementById('pickupDate');
    pickupTimeInput = document.getElementById('pickupTime');
    returnDateInput = document.getElementById('returnDate');
    returnTimeInput = document.getElementById('returnTime');
    totalPriceElement = document.getElementById('totalPrice');
    evPricingNote = document.getElementById('evPricingNote');
    priceBreakdown = document.getElementById('priceBreakdown');
    
    // Set minimum date to today
    const today = new Date().toISOString().split('T')[0];
    pickupDateInput.min = today;
    returnDateInput.min = today;
    
    // Set default dates
    pickupDateInput.value = today;
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    returnDateInput.value = tomorrow.toISOString().split('T')[0];
    
    // Event listeners
    setupEventListeners();
    
    console.log('Apple Bike Rental Service initialized successfully!');
}

function setupEventListeners() {
    // Select bike buttons
    selectBikeBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const bikeId = this.getAttribute('data-bike-id');
            selectBike(bikeId);
        });
    });
    
    // Modal controls
    closeModalBtn.addEventListener('click', closeModal);
    cancelBookingBtn.addEventListener('click', closeModal);
    modalOverlay.addEventListener('click', closeModal);
    
    // Form inputs for price calculation
    [pickupDateInput, pickupTimeInput, returnDateInput, returnTimeInput].forEach(input => {
        input.addEventListener('change', calculatePrice);
    });
    
    // Proceed to booking
    proceedToBookingBtn.addEventListener('click', proceedToGoogleForm);
    
    // Update return date minimum when pickup date changes
    pickupDateInput.addEventListener('change', function() {
        returnDateInput.min = this.value;
        if (returnDateInput.value < this.value) {
            const nextDay = new Date(this.value);
            nextDay.setDate(nextDay.getDate() + 1);
            returnDateInput.value = nextDay.toISOString().split('T')[0];
        }
        calculatePrice();
    });
}

function selectBike(bikeId) {
    const bike = bikeData[bikeId];
    if (!bike) {
        console.error('Bike not found:', bikeId);
        return;
    }
    
    selectedBike = bike;
    selectedBikeName.textContent = bike.name;
    
    // Show/hide EV pricing note
    if (bike.ev_pricing) {
        evPricingNote.style.display = 'block';
    } else {
        evPricingNote.style.display = 'none';
    }
    
    // Reset form
    resetCalculatorForm();
    
    // Show modal
    modal.style.display = 'block';
    document.body.style.overflow = 'hidden';
    
    console.log('Selected:', bike.name);
}

function closeModal() {
    modal.style.display = 'none';
    document.body.style.overflow = 'auto';
    resetCalculatorForm();
}

function resetCalculatorForm() {
    calculatedPrice = 0;
    totalPriceElement.textContent = 'Rs 0';
    priceBreakdown.innerHTML = '';
    proceedToBookingBtn.disabled = true;
    
    // Reset form inputs to default values
    const today = new Date().toISOString().split('T')[0];
    pickupDateInput.value = today;
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    returnDateInput.value = tomorrow.toISOString().split('T')[0];
    
    pickupTimeInput.value = '';
    returnTimeInput.value = '';
}

// Price calculation
function calculatePrice() {
    if (!selectedBike) return;
    
    const pickupDate = pickupDateInput.value;
    const pickupTime = pickupTimeInput.value;
    const returnDate = returnDateInput.value;
    const returnTime = returnTimeInput.value;
    
    // Check if all fields are filled
    if (!pickupDate || !pickupTime || !returnDate || !returnTime) {
        calculatedPrice = 0;
        totalPriceElement.textContent = 'Rs 0';
        priceBreakdown.innerHTML = '';
        proceedToBookingBtn.disabled = true;
        return;
    }
    
    // Create date objects
    const pickup = new Date(pickupDate + 'T' + pickupTime);
    const returnDateTime = new Date(returnDate + 'T' + returnTime);
    
    // Validate dates
    if (returnDateTime <= pickup) {
        alert('Return date/time must be after pickup date/time');
        calculatedPrice = 0;
        totalPriceElement.textContent = 'Rs 0';
        priceBreakdown.innerHTML = '';
        proceedToBookingBtn.disabled = true;
        return;
    }
    
    // Calculate duration in hours
    const durationMs = returnDateTime.getTime() - pickup.getTime();
    const durationHours = Math.ceil(durationMs / (1000 * 60 * 60));
    const durationDays = Math.ceil(durationHours / 24);
    
    let totalPrice = 0;
    let breakdownText = '';
    
    if (selectedBike.ev_pricing) {
        // EV Scooty pricing
        const result = calculateEVPrice(durationHours);
        totalPrice = result.price;
        breakdownText = result.breakdown;
    } else {
        // Regular bike pricing
        const result = calculateRegularPrice(selectedBike, pickup, durationHours, durationDays);
        totalPrice = result.price;
        breakdownText = result.breakdown;
    }
    
    calculatedPrice = totalPrice;
    totalPriceElement.textContent = 'Rs ' + totalPrice;
    priceBreakdown.innerHTML = breakdownText;
    proceedToBookingBtn.disabled = false;
    
    console.log('Price calculated: Rs', totalPrice);
}

// EV pricing calculation
function calculateEVPrice(hours) {
    const hourlyRate = 100;
    const twelveHourPackage = 1000;
    
    if (hours <= 12) {
        const hourlyTotal = hours * hourlyRate;
        
        if (hours === 12) {
            return {
                price: twelveHourPackage,
                breakdown: '12-hour special package: Rs ' + twelveHourPackage
            };
        } else if (hourlyTotal < twelveHourPackage) {
            return {
                price: hourlyTotal,
                breakdown: hours + ' hour(s) x Rs ' + hourlyRate + ' (EV hourly rate)'
            };
        } else {
            return {
                price: twelveHourPackage,
                breakdown: '12-hour package: Rs ' + twelveHourPackage + ' (Better deal)'
            };
        }
    } else {
        const twelveHourBlocks = Math.floor(hours / 12);
        const remainingHours = hours % 12;
        
        let total = twelveHourBlocks * twelveHourPackage;
        let breakdown = twelveHourBlocks + ' x 12-hour package (Rs ' + twelveHourPackage + ')';
        
        if (remainingHours > 0) {
            const remainingCost = remainingHours * hourlyRate;
            total += remainingCost;
            breakdown += ' + ' + remainingHours + ' hour(s) x Rs ' + hourlyRate;
        }
        
        return {
            price: total,
            breakdown: breakdown
        };
    }
}

// Regular bike pricing calculation
function calculateRegularPrice(bike, pickup, hours, days) {
    const pricing = bike.pricing;
    const pickupDay = pickup.getDay(); // 0 = Sunday, 6 = Saturday
    
    let price = 0;
    let breakdown = '';
    
    if (pickupDay === 0) {
        // Sunday
        price = pricing.sunday_special * days;
        breakdown = days + ' day(s) x Rs ' + pricing.sunday_special + ' (Sunday rate)';
    } else if (pickupDay === 6) {
        // Saturday
        price = pricing.saturday_premium * days;
        breakdown = days + ' day(s) x Rs ' + pricing.saturday_premium + ' (Saturday rate)';
    } else {
        // Weekdays
        if (hours <= 24) {
            price = pricing.weekday_hourly * hours;
            breakdown = hours + ' hour(s) x Rs ' + pricing.weekday_hourly + ' (Weekday hourly)';
        } else {
            price = pricing.weekday_daily * days;
            breakdown = days + ' day(s) x Rs ' + pricing.weekday_daily + ' (Weekday daily)';
        }
    }
    
    return {
        price: price,
        breakdown: breakdown
    };
}

function proceedToGoogleForm() {
    if (!selectedBike || calculatedPrice <= 0) {
        alert('Please calculate the price first');
        return;
    }
    
    // Close modal
    closeModal();
    
    // Open Google Form
    setTimeout(() => {
        window.open(businessData.googleFormUrl, '_blank');
        
        // Show confirmation
        alert('Your ' + selectedBike.name + ' booking (Rs ' + calculatedPrice + ') is ready! Please fill out the Google Form to complete your booking.');
    }, 300);
    
    console.log('Booking details:', {
        bike: selectedBike.name,
        price: calculatedPrice,
        pickup: pickupDateInput.value + ' ' + pickupTimeInput.value,
        return: returnDateInput.value + ' ' + returnTimeInput.value
    });
}

// Error handling
window.addEventListener('error', function(e) {
    console.error('App error:', e.error);
});

console.log('Apple Bike Rental Service - Ready!');
console.log('Contact: ' + businessData.phone);
console.log('Email: ' + businessData.email);
