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
  
    if (!firebase.apps.length) {
        firebase.initializeApp(firebaseConfig);
    }
  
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
    
    function deleteprofile() {
        const user = auth.currentUser;
        const userId = user.uid;
        const userRef = database.ref('customers/' + userId);
    
        userRef.once('value')
            .then((snapshot) => {
                const data = snapshot.val();
                const currentProfilePictureURL = data.profile_picture_url;
    
                if (currentProfilePictureURL !== '../img/default_profile_picture.jpg') {
                    const storageRef = firebase.storage().refFromURL(currentProfilePictureURL);
    
                    storageRef.delete()
                        .then(() => console.log("Profile picture deleted from storage"))
                        .catch((error) => console.error("Error deleting profile picture from storage: " + error.message));

                    return userRef.update({
                        profile_picture_url: null
                    });
                }
            })
            .then(() => {
                showAlert('Profile picture deleted successfully!', 'success');
            })
            .catch((error) => {
                showAlert('No Profile Picture to delete!', 'danger');
                return;
            });
    
        return false;
    }    

    function editprofile(e) {
        e.preventDefault();
        const firstName = document.getElementById('firstname').value;
        const lastName = document.getElementById('lastname').value;
        const about = document.getElementById('about').value;
        const email = document.getElementById('email2').value;
        const id = document.getElementById('id2').value;
        const section = document.getElementById('section2').value;
      
        if (!firstName || !lastName || !email) {
          showAlert('Please fill in required inputs', 'danger');
          return;
        }
      
        const user = auth.currentUser;
        const userId = user.uid;
        const userRef = database.ref('customers/' + userId);
      
        const profilePictureInput = document.getElementById('profilePicture');
        const profilePictureFile = profilePictureInput.files[0];
      
        if (profilePictureFile) {
          const storageRef = firebase.storage().ref();
          const profilePictureRef = storageRef.child('profile/' + userId + '/profilePicture');
      
          profilePictureRef.put(profilePictureFile)
            .then((snapshot) => snapshot.ref.getDownloadURL())
            .then((downloadURL) => {
              const updatedProfile = {
                firstname: firstName,
                lastname: lastName,
                about: about,
                email: email,
                StudentID: id,
                YearSection: section,
                profile_picture_url: downloadURL,
              };
      
              return userRef.update(updatedProfile);
            })
            .then(() => showAlert('Profile Info updated successfully!', 'success'))
            .catch((error) => showAlert('Error updating profile', 'danger'));
        } else {
          const updatedProfile = {
            firstname: firstName,
            lastname: lastName,
            about: about,
            email: email,
            StudentID: id,
            YearSection: section,
          };
      
          userRef.update(updatedProfile)
            .then(() => showAlert('Profile Info updated successfully!', 'success'))
            .catch((error) => showAlert('Error updating profile', 'danger'));
        }
    }      
    
    function changepassword(e) {
        e.preventDefault();
        const currentPassword = document.getElementById('currentPassword').value;
        const newPassword = document.getElementById('newPassword').value;
        const renewPassword = document.getElementById('renewPassword').value;

        if (!newPassword || !renewPassword) {
            showAlert('Please fill in all inputs', 'danger');
            return;
        }

        if (newPassword !== renewPassword) {
            showAlert('New password and re-entered password do not match.', 'danger')
            return;
        }

        if (currentPassword == newPassword) {
            showAlert("Current password can't be the same as your new Password", 'danger');
            return;
        }

        const user = auth.currentUser;
        const credential = firebase.auth.EmailAuthProvider.credential(
            user.email,
            currentPassword
        );
    
        user.reauthenticateWithCredential(credential)
            .then(() => {
                return user.updatePassword(newPassword);
            })
            .then(() => {
                const userId = user.uid;
                const userRef = database.ref('customers/' + userId);
    
                userRef.update({
                    password: newPassword
                });
                showAlert('Password changed successfully!', 'success');
                document.getElementById('currentPassword').value = '';
                document.getElementById('newPassword').value = '';
                document.getElementById('renewPassword').value = '';
            })
            .catch((error) => {
                console.error(error.message);
                showAlert('Incorrect Password!', 'danger');
            });
    }    
    
    window.changepassword = changepassword;
    window.editprofile = editprofile;
    window.deleteprofile = deleteprofile;
});
