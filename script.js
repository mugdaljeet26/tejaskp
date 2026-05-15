document.addEventListener('DOMContentLoaded', () => {
    // Shared Elements
    const togglePassword = document.getElementById('togglePassword');
    const passwordInput = document.getElementById('password');

    // Password Visibility Toggle
    if (togglePassword && passwordInput) {
        togglePassword.addEventListener('click', () => {
            const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
            passwordInput.setAttribute('type', type);
            togglePassword.textContent = type === 'password' ? 'Show' : 'Hide';
        });
    }

    // --- Signup Page Logic ---
    const signupForm = document.getElementById('signupForm');
    if (signupForm) {
        const empIdInput = document.getElementById('employeeId');
        const regPassword = document.getElementById('regPassword');
        const confirmPassword = document.getElementById('confirmPassword');
        const strengthBar = document.getElementById('strengthBar');
        const photoInput = document.getElementById('profilePhoto');
        const photoPreview = document.getElementById('photoPreview');
        const successMsg = document.getElementById('successMsg');

        // Generate Unique Employee ID
        const generateEmpId = () => {
            const random = Math.floor(1000 + Math.random() * 9000);
            return `TSPK-${random}`;
        };
        empIdInput.value = generateEmpId();

        // Password Strength Indicator
        regPassword.addEventListener('input', (e) => {
            const val = e.target.value;
            let strength = 0;
            if (val.length > 5) strength += 25;
            if (val.match(/[A-Z]/)) strength += 25;
            if (val.match(/[0-9]/)) strength += 25;
            if (val.match(/[^A-Za-z0-9]/)) strength += 25;

            strengthBar.style.width = strength + '%';
            if (strength <= 25) strengthBar.style.background = '#ff3e3e';
            else if (strength <= 50) strengthBar.style.background = '#ffcc00';
            else if (strength <= 75) strengthBar.style.background = '#00f2ff';
            else strengthBar.style.background = '#00ff88';
        });

        // Photo Preview
        photoInput.addEventListener('change', function() {
            const file = this.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    photoPreview.innerHTML = `<img src="${e.target.result}" alt="Preview">`;
                };
                reader.readAsDataURL(file);
            }
        });

        // Signup Form Submission
        signupForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            if (regPassword.value !== confirmPassword.value) {
                document.getElementById('matchError').style.display = 'block';
                return;
            }

            const userData = {
                fullName: document.getElementById('fullName').value,
                empId: empIdInput.value,
                email: document.getElementById('regEmail').value,
                phone: document.getElementById('phone').value,
                dept: document.getElementById('department').value,
                password: btoa(regPassword.value), // Simple simulated encryption (Base64)
                photo: photoPreview.querySelector('img') ? photoPreview.querySelector('img').src : null
            };

            // Store in LocalStorage
            localStorage.setItem('employee_' + userData.email, JSON.stringify(userData));
            
            successMsg.style.display = 'block';
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 2000);
        });
    }

    // --- Login Page Logic ---
    const loginForm = document.getElementById('loginForm');
    const loginTabs = document.querySelectorAll('.login-tab');

    if (loginTabs.length > 0) {
        loginTabs.forEach(tab => {
            tab.addEventListener('click', () => {
                loginTabs.forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                loginForm.dataset.activeRole = tab.dataset.role;
                
                // Optional: Update UI based on role
                const welcomeText = document.querySelector('.welcome-text');
                const loginBtn = document.querySelector('#loginForm .btn-primary');
                if (tab.dataset.role === 'admin') {
                    welcomeText.textContent = 'Administrator Secure Access';
                    loginBtn.textContent = 'Login as Admin';
                } else {
                    welcomeText.textContent = 'Portal Login Access';
                    loginBtn.textContent = 'Login as Employee';
                }
            });
        });
    }

    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = document.getElementById('email').value;
            const passwordRaw = document.getElementById('password').value;
            const password = btoa(passwordRaw);
            const rememberMe = document.getElementById('rememberMe').checked;
            const selectedRole = loginForm.dataset.activeRole || 'employee';

            // Hardcoded Admin Check
            const adminEmail = 'mugdaljeet27@gamil.com';
            const adminPass = 'Jeet@2627';

            if (selectedRole === 'admin') {
                if (email === adminEmail && passwordRaw === adminPass) {
                    const sessionData = {
                        email: adminEmail,
                        name: 'System Admin',
                        empId: 'TSPK-ADMIN',
                        role: 'admin',
                        photo: null,
                        loggedInAt: new Date().toISOString()
                    };
                    if (rememberMe) localStorage.setItem('session', JSON.stringify(sessionData));
                    else sessionStorage.setItem('session', JSON.stringify(sessionData));
                    window.location.href = 'admin.html';
                    return;
                } else {
                    document.getElementById('emailError').textContent = 'Invalid Admin credentials.';
                    document.getElementById('emailError').style.display = 'block';
                    return;
                }
            }

            // Regular Employee Check
            const storedUser = localStorage.getItem('employee_' + email);
            
            if (storedUser) {
                const user = JSON.parse(storedUser);
                const userRole = user.role || 'employee';

                if (user.password === password) {
                    // Check role match
                    if (userRole !== selectedRole) {
                        const errorMsg = document.getElementById('emailError');
                        errorMsg.textContent = `This account is registered as ${userRole}. Please use the correct tab.`;
                        errorMsg.style.display = 'block';
                        return;
                    }

                    // Successful Login
                    const sessionData = {
                        email: user.email,
                        name: user.fullName,
                        empId: user.empId,
                        role: userRole,
                        photo: user.photo,
                        loggedInAt: new Date().toISOString()
                    };
                    
                    if (rememberMe) {
                        localStorage.setItem('session', JSON.stringify(sessionData));
                    } else {
                        sessionStorage.setItem('session', JSON.stringify(sessionData));
                    }

                    // Redirect based on role
                    if (userRole === 'admin') {
                        window.location.href = 'admin.html';
                    } else {
                        window.location.href = 'dashboard.html';
                    }
                } else {
                    document.getElementById('passwordError').style.display = 'block';
                    document.getElementById('passwordError').textContent = 'Incorrect password.';
                }
            } else {
                document.getElementById('emailError').style.display = 'block';
                document.getElementById('emailError').textContent = 'Account not found. Please register.';
            }
        });
    }
});
