document.addEventListener('DOMContentLoaded', () => {
    const observerOptions = {
        root: document.getElementById('snap-container'),
        threshold: 0.4
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const elements = entry.target.querySelectorAll('.reveal');
                elements.forEach(el => el.classList.add('active'));
            } else {
                // Optional: remove class to replay animation when scrolling back
                // entry.target.querySelectorAll('.reveal').forEach(el => el.classList.remove('active'));
            }
        });
    }, observerOptions);

    document.querySelectorAll('.snap-section').forEach(section => {
        observer.observe(section);
    });

    // Handle button clicks for smooth transition
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                targetElement.scrollIntoView({
                    behavior: 'smooth'
                });
            }
        });
    });

    // Handle Form Submission - WORLD-CLASS OVERHAUL
    const inquiryForm = document.getElementById('inquiry-form');
    const formStatus = document.getElementById('form-status');
    const successOverlay = document.getElementById('success-overlay');
    const progressBar = document.getElementById('progress-bar');
    const steps = document.querySelectorAll('.form-step');
    let currentStep = 1;

    if (inquiryForm) {
        // CONFIGURATION
        const FORMSPREE_ID = ""; // Paste your Formspree ID here for seamless submission
        const RECEIVER_EMAIL = "Weareonlinecanvassers@outlook.com";
        
        const targetUrl = FORMSPREE_ID 
            ? `https://formspree.io/f/${FORMSPREE_ID}`
            : `https://formspree.io/${RECEIVER_EMAIL}`;

        console.log('Inquiry System initialized. Mode:', FORMSPREE_ID ? 'AJAX' : 'Standard Redirect');

        const updateProgress = () => {
            const progress = (currentStep / steps.length) * 100;
            progressBar.style.width = `${progress}%`;
        };

        const showStep = (step) => {
            steps.forEach(s => s.classList.remove('active'));
            const target = inquiryForm.querySelector(`.form-step[data-step="${step}"]`);
            if (target) {
                target.classList.add('active');
                updateProgress();
            }
        };

        // Initialize first step
        showStep(1);

        const validateStep = (step) => {
            const stepElement = inquiryForm.querySelector(`.form-step[data-step="${step}"]`);
            const currentFields = stepElement.querySelectorAll('input[required], textarea[required]');
            let valid = true;
            
            currentFields.forEach(field => {
                if (field.type === 'radio') {
                    const group = stepElement.querySelectorAll(`input[name="${field.name}"]`);
                    const checked = Array.from(group).some(r => r.checked);
                    if (!checked) valid = false;
                } else if (!field.value.trim()) {
                    valid = false;
                }
            });
            
            return valid;
        };

        // Navigation
        inquiryForm.querySelectorAll('.next-step').forEach(btn => {
            btn.addEventListener('click', () => {
                if (validateStep(currentStep)) {
                    currentStep++;
                    showStep(currentStep);
                } else {
                    // Quick visual feedback for validation
                    const activeStep = inquiryForm.querySelector(`.form-step[data-step="${currentStep}"]`);
                    activeStep.style.animation = 'none';
                    activeStep.offsetHeight; // trigger reflow
                    activeStep.style.animation = 'fadeIn 0.5s ease';
                    
                    formStatus.textContent = 'Please fill out all required fields.';
                    formStatus.className = 'form-status error';
                    setTimeout(() => formStatus.textContent = '', 3000);
                }
            });
        });

        inquiryForm.querySelectorAll('.prev-step').forEach(btn => {
            btn.addEventListener('click', () => {
                currentStep--;
                showStep(currentStep);
            });
        });

        // Global Reset Function (exposed to window)
        window.resetInquiry = () => {
            currentStep = 1;
            inquiryForm.reset();
            successOverlay.classList.remove('active');
            showStep(1);
            formStatus.textContent = '';
            formStatus.className = 'form-status';
        };

        inquiryForm.addEventListener('submit', async (e) => {
            if (FORMSPREE_ID) {
                e.preventDefault();
                
                const submitBtn = inquiryForm.querySelector('button[type="submit"]');
                const originalBtnText = submitBtn.textContent;
                
                // UI Feedback
                submitBtn.textContent = 'Processing...';
                submitBtn.classList.add('loading');
                submitBtn.disabled = true;

                const formData = new FormData(inquiryForm);

                try {
                    const response = await fetch(targetUrl, {
                        method: 'POST',
                        body: formData,
                        headers: { 'Accept': 'application/json' }
                    });

                    if (response.ok) {
                        successOverlay.classList.add('active');
                    } else {
                        throw new Error('Submission failed');
                    }
                } catch (error) {
                    formStatus.textContent = 'Oops! Something went wrong. Please try again.';
                    formStatus.className = 'form-status error';
                    submitBtn.textContent = originalBtnText;
                    submitBtn.classList.remove('loading');
                    submitBtn.disabled = false;
                }
            } else {
                // FALLBACK: Standard Redirect Submission
                const submitBtn = inquiryForm.querySelector('button[type="submit"]');
                submitBtn.textContent = 'REDIRECTING...';
                submitBtn.classList.add('loading');
                // No e.preventDefault() here means it redirects automatically
            }
        });
    }
});



