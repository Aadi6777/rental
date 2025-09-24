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
    console.log('Apple Bike Rental Service - Loading with CORRECTED pricing...');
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
    
    console.log('Apple Bike Rental Service initialized with CORRECTED pricing!');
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

// CORRECTED PRICE CALCULATION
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
    
    // Calculate exact duration in hours
    const durationMs = returnDateTime.getTime() - pickup.getTime();
    const durationHours = durationMs / (1000 * 60 * 60); // Exact hours (not rounded)
    
    let totalPrice = 0;
    let breakdownText = '';
    
    if (selectedBike.ev_pricing) {
        // EV Scooty pricing - CORRECTED
        const result = calculateEVPrice(Math.ceil(durationHours)); // Round up for EV
        totalPrice = result.price;
        breakdownText = result.breakdown;
    } else {
        // Regular bike pricing - CORRECTED
        const result = calculateRegularPrice(selectedBike, pickup, returnDateTime, durationHours);
        totalPrice = result.price;
        breakdownText = result.breakdown;
    }
    
    calculatedPrice = totalPrice;
    totalPriceElement.textContent = 'Rs ' + totalPrice;
    priceBreakdown.innerHTML = breakdownText;
    proceedToBookingBtn.disabled = false;
    
    console.log('CORRECTED Price calculated:', totalPrice, 'for', durationHours.toFixed(2), 'hours');
}

// EV pricing calculation - CORRECTED
function calculateEVPrice(hours) {
    const hourlyRate = 100;
    const twelveHourPackage = 1000;
    
    if (hours <= 12) {
        const hourlyTotal = hours * hourlyRate;
        
        if (hours === 12) {
            // Exactly 12 hours - use package
            return {
                price: twelveHourPackage,
                breakdown: '12-hour special package: Rs ' + twelveHourPackage
            };
        } else if (hourlyTotal <= twelveHourPackage) {
            // Hourly is cheaper or equal
            return {
                price: hourlyTotal,
                breakdown: hours + ' hour(s) × Rs ' + hourlyRate + ' = Rs ' + hourlyTotal
            };
        } else {
            // Package is better deal
            return {
                price: twelveHourPackage,
                breakdown: '12-hour package: Rs ' + twelveHourPackage + ' (saves Rs ' + (hourlyTotal - twelveHourPackage) + ')'
            };
        }
    } else {
        // More than 12 hours - use combination
        const twelveHourBlocks = Math.floor(hours / 12);
        const remainingHours = hours % 12;
        
        let total = twelveHourBlocks * twelveHourPackage;
        let breakdown = twelveHourBlocks + ' × 12-hour package = Rs ' + (twelveHourBlocks * twelveHourPackage);
        
        if (remainingHours > 0) {
            const remainingCost = remainingHours * hourlyRate;
            total += remainingCost;
            breakdown += ' + ' + remainingHours + ' hour(s) × Rs ' + hourlyRate + ' = Rs ' + remainingCost;
        }
        
        return {
            price: total,
            breakdown: breakdown + ' | Total: Rs ' + total
        };
    }
}

// CORRECTED Regular bike pricing calculation
function calculateRegularPrice(bike, pickup, returnDateTime, durationHours) {
    const pricing = bike.pricing;
    const pickupDay = pickup.getDay(); // 0 = Sunday, 6 = Saturday
    
    let price = 0;
    let breakdown = '';
    
    // Determine if it's multi-day rental
    const pickupDateStr = pickup.toDateString();
    const returnDateStr = returnDateTime.toDateString();
    const isMultiDay = pickupDateStr !== returnDateStr;
    
    if (isMultiDay) {
        // Multi-day rental - calculate based on pickup day type
        const days = Math.ceil(durationHours / 24);
        
        if (pickupDay === 0) {
            // Sunday pickup
            price = pricing.sunday_special * days;
            breakdown = days + ' day(s) × Rs ' + pricing.sunday_special + ' (Sunday rate) = Rs ' + price;
        } else if (pickupDay === 6) {
            // Saturday pickup
            price = pricing.saturday_premium * days;
            breakdown = days + ' day(s) × Rs ' + pricing.saturday_premium + ' (Saturday rate) = Rs ' + price;
        } else {
            // Weekday pickup
            price = pricing.weekday_daily * days;
            breakdown = days + ' day(s) × Rs ' + pricing.weekday_daily + ' (Weekday rate) = Rs ' + price;
        }
    } else {
        // Same-day rental - choose between hourly and daily
        const hours = Math.ceil(durationHours);
        
        if (pickupDay === 0) {
            // Sunday - only daily rate available
            price = pricing.sunday_special;
            breakdown = 'Same day (Sunday) = Rs ' + pricing.sunday_special;
        } else if (pickupDay === 6) {
            // Saturday - only daily rate available
            price = pricing.saturday_premium;
            breakdown = 'Same day (Saturday) = Rs ' + pricing.saturday_premium;
        } else {
            // Weekday - choose between hourly and daily
            const hourlyTotal = pricing.weekday_hourly * hours;
            const dailyTotal = pricing.weekday_daily;
            
            if (hourlyTotal <= dailyTotal) {
                // Hourly is cheaper or equal
                price = hourlyTotal;
                breakdown = hours + ' hour(s) × Rs ' + pricing.weekday_hourly + ' = Rs ' + hourlyTotal + ' (hourly rate)';
            } else {
                // Daily is better
                price = dailyTotal;
                breakdown = 'Full day rate = Rs ' + dailyTotal + ' (saves Rs ' + (hourlyTotal - dailyTotal) + ')';
            }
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

console.log('Apple Bike Rental Service - Ready with CORRECTED pricing!');
console.log('Contact: ' + businessData.phone);
console.log('Email: ' + businessData.email);
