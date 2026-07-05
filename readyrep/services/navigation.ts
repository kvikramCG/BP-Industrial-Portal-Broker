// This function navigates the user to the home page.
export const navigateToHome = () => {
    window.location.href = '/home';
}

// This function navigates the user to the Choose plan page.
export const navigateToChoosePlan = () => {
    window.location.href = '/CustomerEnrollment/UtilityAndEnergy';
}

export const navigateToPayment = () => {
    window.location.href = '/CustomerEnrollment/deposit';
}
// This function navigates the user to the payment page.
export const navigateToAutoPay=()=>{
    window.location.href='/CustomerEnrollment/AutopayDetails'
}


export const navigateToEnroll = () => {
    window.location.href = '/CustomerEnrollment/Enroll';
}


export const navigateToReviewDetails = () => {
    window.location.href = '/CustomerEnrollment/reviewDetail';
}



export const navigateToConfirmOrder = () => {
    window.location.href = '/CustomerEnrollment/confirmOrder';
}



// This function navigates the user to the page confirming their enrollment.
export const navigateToConfirmation = () => {
    window.location.href = '/CustomerEnrollment/EnrolmentConfirmation';
}