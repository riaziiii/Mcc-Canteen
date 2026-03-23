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
            window.location.href = '../index.html';
        }).catch(function (error) {
            window.location.href = '../index.html';
        });
    }

    function update2(user) {
        firebase.database().ref('/.info/serverTimeOffset')
                .once('value')
                .then(function (data) {
                    var serverTimeOffset = data.val();
                    var serverTime = Date.now() + serverTimeOffset;
                    var formattedServerTime = new Date(serverTime).toLocaleString();
                    return firebase.database().ref('customers/' + user.uid)
                        .once('value')
                        .then(function (snapshot) {
                            var data = snapshot.val();
                            var role = data.role;
                            var email = data.email;
                            var id = data.StudentID;
                            var section = data.YearSection;
                            var fname = data.firstname;
                            var lname = data.lastname;
                            var about = data.about;
                            var fullname = fname + " " + lname;
                            var picture = data.profile_picture_url;
                            document.getElementById('role').textContent = role;
                            document.getElementById('fullname').textContent = fullname;
                            document.getElementById('fullname2').textContent = fullname;
                            document.getElementById('profile').src = picture || '../img/default_profile_picture.jpg';
                            if (window.location.href.includes('profile.html')) {
                                document.getElementById('about').value = about || "";
                                document.getElementById('about2').textContent = about || "";
                                document.getElementById('profile2').src = picture || '../img/default_profile_picture.jpg';
                                document.getElementById('profile3').src = picture || '../img/default_profile_picture.jpg';
                                document.getElementById('fullname3').textContent = fullname;
                                document.getElementById('fullname4').textContent = fullname;
                                document.getElementById('role2').textContent = role;
                                document.getElementById('email').textContent = email;
                                document.getElementById('firstname').value = fname;
                                document.getElementById('lastname').value = lname;
                                document.getElementById('email2').value = email;
                                if (role == 'Student') {
                                    document.getElementById('id').textContent = id;
                                    document.getElementById('section').textContent = section;
                                    document.getElementById('id2').value = id;
                                    document.getElementById('section2').value = section;
                                    document.getElementById('sw1').style.visibility = 'visible';
                                    document.getElementById('sw2').style.visibility = 'visible';
                                    document.getElementById('sw3').style.visibility = 'visible';
                                    document.getElementById('sw4').style.visibility = 'visible';
                                } else {
                                    document.getElementById('sw1').style.visibility = 'hidden';
                                    document.getElementById('sw2').style.visibility = 'hidden';
                                    document.getElementById('sw3').style.visibility = 'hidden';
                                    document.getElementById('sw4').style.visibility = 'hidden';
                                }
                                document.getElementById('time').innerHTML = formattedServerTime;
                            }
                            return firebase.database().ref('customers/' + user.uid).update({
                                last_login: formattedServerTime
                            });
                        });
                })
    }
    
    function update(user) {
        firebase.database().ref('/.info/serverTimeOffset')
                .once('value')
                .then(function (data) {
                    var serverTimeOffset = data.val();
                    var serverTime = Date.now() + serverTimeOffset;
                    var formattedServerTime = new Date(serverTime).toLocaleString();
                    return firebase.database().ref('customers/' + user.uid)
                        .once('value')
                        .then(function (snapshot) {
                            var data = snapshot.val();
                            var role = data.role;
                            var email = data.email;
                            var id = data.StudentID;
                            var section = data.YearSection;
                            var fname = data.firstname;
                            var lname = data.lastname;
                            var about = data.about;
                            var fullname = fname + " " + lname;
                            var picture = data.profile_picture_url;
                            document.getElementById('role').textContent = role;
                            document.getElementById('fullname').textContent = fullname;
                            document.getElementById('fullname2').textContent = fullname;
                            document.getElementById('profile').src = picture || '../img/default_profile_picture.jpg';
                            if (window.location.href.includes('profile.html')) {
                                document.getElementById('about2').textContent = about;
                                document.getElementById('profile2').src = picture || '../img/default_profile_picture.jpg';
                                document.getElementById('profile3').src = picture || '../img/default_profile_picture.jpg';
                                document.getElementById('fullname3').textContent = fullname;
                                document.getElementById('fullname4').textContent = fullname;
                                document.getElementById('role2').textContent = role;
                                document.getElementById('email').textContent = email;
                                if (role == 'Student') {
                                    document.getElementById('id').textContent = id;
                                    document.getElementById('section').textContent = section;
                                    document.getElementById('sw1').style.visibility = 'visible';
                                    document.getElementById('sw2').style.visibility = 'visible';
                                    document.getElementById('sw3').style.visibility = 'visible';
                                    document.getElementById('sw4').style.visibility = 'visible';
                                } else {
                                    document.getElementById('sw1').style.visibility = 'hidden';
                                    document.getElementById('sw2').style.visibility = 'hidden';
                                    document.getElementById('sw3').style.visibility = 'hidden';
                                    document.getElementById('sw4').style.visibility = 'hidden';
                                }
                                document.getElementById('time').innerHTML = formattedServerTime;
                            }

                            firebase.database().ref('customers/' + user.uid + '/cart')
                            .once('value')
                            .then(function (cartSnapshot) {
                                var cartItems = cartSnapshot.val();
                                if (window.location.href.includes('cart.html')) {
                                    document.getElementById('cn2').style.visibility = 'hidden';
                                }
                                if (cartItems) {
                                    var cartNumber = Object.keys(cartItems).length;
                                    document.getElementById('cartn').textContent = cartNumber;
                                    if (window.location.href.includes('cart.html')) {
                                        document.getElementById('cartn2').textContent = cartNumber;
                                        document.getElementById('cn2').style.visibility = 'visible';
                                    }
                                } else {
                                    document.getElementById('cartn').textContent = '';
                                    if (window.location.href.includes('cart.html')) {
                                        document.getElementById('cartn2').textContent = '';
                                        document.getElementById('cn2').style.visibility = 'hidden';
                                    }
                                }
                            });
                            
                            return firebase.database().ref('customers/' + user.uid).update({
                                last_login: formattedServerTime
                            });
                        });
                })
    }

    auth.onAuthStateChanged(function (user) {
        if (user) {
            update2(user);
            intervalId = setInterval(function () {
                update(user);
            }, 500)
        } else {
            clearInterval(intervalId);
            window.location.href = '../index.html';
        }
    });
    window.signout = signout;
});
