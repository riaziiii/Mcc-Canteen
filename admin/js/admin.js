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
    var intervalId;

    function signout() {
        firebase.auth().signOut().then(function () {
            window.location.href = 'index.html';
        }).catch(function (error) {
            alert("Error occurred while signing out: " + error.message);
        });
    }
    
    function update(user) {
        firebase.database().ref('/.info/serverTimeOffset')
                .once('value')
                .then(function (data) {
                    var serverTimeOffset = data.val();
                    var serverTime = Date.now() + serverTimeOffset;
                    var formattedServerTime = new Date(serverTime).toLocaleString();
                    return firebase.database().ref('admin/' + user.uid)
                        .once('value')
                        .then(function (snapshot) {
                            var data = snapshot.val();
                            var role = data.role;
                            if (role == 'Admin') {
                                var email = data.email;
                                var fname = data.firstname;
                                var lname = data.lastname;
                                var fullname = fname + " " + lname;
                                var picture = data.profile_picture_url
                                document.getElementById('role').textContent = role;
                                document.getElementById('fullname').textContent = fullname;
                                document.getElementById('fullname2').textContent = fullname;
                                document.getElementById('profile').src = picture || '../img/default_profile_picture.jpg';
                            } else {
                                window.location.href = '../index.html';
                            }
                            return firebase.database().ref('admin/' + user.uid).update({
                                last_login: formattedServerTime
                            });
                        });
                })
    }

    auth.onAuthStateChanged(function (user) {
        if (user) {
            firebase.database().ref('admin/' + user.uid)
            .once('value')
            .then(function (snapshot) {
              var data = snapshot.val();
              var role = data.role;
              if (role == "Admin") {
                update(user);
                intervalId = setInterval(function () {
                    update(user);
                }, 3000)
              } else {
                window.location.href = 'index.html';
              }
            })
            .catch(function (error) {
                window.location.href = 'index.html';
            });
        } else {
            clearInterval(intervalId);
            window.location.href = 'index.html';
        }
    });
    window.signout = signout;
});
