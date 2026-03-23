document.addEventListener('DOMContentLoaded', function () {
  var firebaseConfig = {
      apiKey: "AIzaSyCGImRuoPDOJPrDfEaCSAk2wXZkEqJ1HJE",
      authDomain: "canteen-ordering-5490e.firebaseapp.com",
      databaseURL: "https://canteen-ordering-5490e-default-rtdb.firebaseio.com",
      projectId: "canteen-ordering-5490e",
      storageBucket: "canteen-ordering-5490e.appspot.com",
      messagingSenderId: "51184200464",
      appId: "1:51184200464:web:60a087a9b2aa71bf439395",
      measurementId: "G-E5JKB35PMH"
  };

  firebase.initializeApp(firebaseConfig);

  const auth = firebase.auth();
  const database = firebase.database();

  function showAlert(message, type) {
    var alertTimeout;
    var alertClass = type === 'success' ? 'alert-success' : 'alert-danger';
    var alert = '<div class="alert ' + alertClass + ' alert-dismissible fade show" role="alert">' +
                message +
                '<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>' +
                '</div>';
    var alertContainer = document.getElementById('alert-container');
    
    clearTimeout(alertTimeout);

    while (alertContainer.firstChild) {
        alertContainer.removeChild(alertContainer.firstChild);
    }
    alertContainer.insertAdjacentHTML('afterbegin', alert);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    var alertElement = alertContainer.querySelector('.alert');
    if (alertElement) {
        alertTimeout = setTimeout(function() {
            new bootstrap.Alert(alertElement).close();
        }, 3000);
    }
  }

  function selectrole() {
    const role = document.getElementById('role').value;
    if (role == "Student") {
      console.log(role)
      document.getElementById('student1').style.display = 'block';
      document.getElementById('student2').style.display = 'block';
    } else {
      console.log(role)
      document.getElementById('student1').style.display = 'none';
      document.getElementById('student2').style.display = 'none';
    }
  }

  function register(e) {
    e.preventDefault()
    const id = document.getElementById('StudID').value;
    const ys = document.getElementById('ys').value;
    const email = document.getElementById('email').value.toLowerCase();
    const password = document.getElementById('password').value;
    const fname = document.getElementById('fname').value;
    const lname = document.getElementById('lname').value;
    const role = document.getElementById('role').value;
    const accept = document.getElementById("accept");

    if (!email || !password || !fname || !lname || !role) {
      showAlert('Please fill in required inputs', 'danger');
      return;
    }

    if (!accept.checked) {
      showAlert('Please agree to the terms and condition!', 'danger');
      return;
    }

    if (role == "Student") {
      if (!validateField(id) || !validateField(ys)) {
        return;
      }
    }

    if (!validateEmail(email)) {
      showAlert('Email is invalid format', 'danger');
      return;
    }

    if (!validatePassword(password)) {
      showAlert('Password must be at least 6 characters long.', 'danger');
      return;
    }

    auth.createUserWithEmailAndPassword(email, password)
      .then(function () {
        const user = auth.currentUser;
        const userData = {
          YearSection: ys,
          StudentID: id,
          email: email,
          firstname: fname,
          lastname: lname,
          role: role,
          password: password
        };

        const databaseRef = database.ref();

        databaseRef.child('customers/' + user.uid).set(userData)
          .then(function () {
              window.location.href = 'index.html';
          })
          .catch(function (error) {
            showAlert("Error occurred while saving user data: " + error.message, 'danger');
          });
      })
      .catch(function (error) {
        alert(error.message);
      });
  }

  function login(e) {
    e.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const RememberMe = document.getElementById('RememberMe');

    if (!email || !password) {
      showAlert('Please fill in required inputs', 'danger');
      return;
    }
    
    if (!validateEmail(email)) {
      showAlert('The email must be in the correct format.', 'danger');
      return;
    }
  
    if (!validatePassword(password)) {
      showAlert('The password must be atleast 6 letters long.', 'danger');
      return;
    }

    let remember = false;

    if (RememberMe.checked) {
      remember = true;
    }
  
    auth.signInWithEmailAndPassword(email, password)
        .then(function (userCredential) {
          const user = auth.currentUser;
          const userData = {
            RememberMe: remember,
          };

          const databaseRef = database.ref();

          databaseRef.child('customers/' + user.uid).update(userData)
            .then(function () {
                window.location.href = 'home/home.html';
            })
        })
        .catch(function (error) {
            showAlert('Incorrect Password or Email!', 'danger');
        });
  }
  
  function validateEmail(email) {
    const expression = /^[^@]+@\w+(\.\w+)+\w$/;
    return expression.test(email);
  }

  function validatePassword(password) {
    return password.length >= 6;
  }

  function validateField(field) {
    return field != null && field.length > 0;
  }

  firebase.auth().onAuthStateChanged(function(user) {

    if (user) {
      const databaseRef = database.ref('customers/' + user.uid);
      databaseRef.once('value')
        .then(function(snapshot) {
          const data = snapshot.val();
          const rem = data.RememberMe;
          if (rem) {
            window.location.href = 'home/home.html';
          } else {
            return;
          }
        })
        .catch(function(error) {
          console.error("Error fetching RememberMe value:", error);
        });
    } else {
    
    }
  });


  window.register = register;
  window.login = login;
  window.selectrole = selectrole;
});