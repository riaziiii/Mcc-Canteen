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
  
    function login(e) {
      e.preventDefault()
      const email = document.getElementById('email').value;
      const password = document.getElementById('password').value;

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
    
      auth.signInWithEmailAndPassword(email, password)
      .then((userCredential) => {
        const user = userCredential.user;
  
        firebase.database().ref('admin/' + user.uid)
          .once('value')
          .then(function (snapshot) {
            var data = snapshot.val();
            var role = data.role;
            if (role == 'Admin') {
              window.location.href = 'dashboard.html';
            } else {
              showAlert("You can't use a user account in Admin!", 'danger');
            }
          })
          .catch(function (error) {
            showAlert("You can't use a user account in Admin!", 'danger');
          });
      })
      .catch((error) => {
        showAlert("Incorrect Password or Email", 'danger');
      });
    }

    function validateEmail(email) {
      const expression = /^[^@]+@\w+(\.\w+)+\w$/;
      return expression.test(email);
    }
  
    function validatePassword(password) {
      return password.length >= 6;
    }

    window.login = login;
  });