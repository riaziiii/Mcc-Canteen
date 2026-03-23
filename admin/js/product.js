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

    function addproduct(e) {
        e.preventDefault();
        var pname = document.getElementById('pname').value;
        var price = document.getElementById('price').value;
        var pimageInput = document.getElementById('pimage');
        var ptype = document.getElementById('ptype').value;
        var pcategory = document.getElementById('pcategory').value;
    
        if (!pname || !price || !pimageInput || !ptype || !pcategory || !pimageInput.files || pimageInput.files.length === 0) {
            showAlert('Please fill in all inputs!', 'danger');
            return;
        }
    
        var pimage = pimageInput.files[0];
        
        var productRef = database.ref('products');
        productRef.once('value')
            .then(function(snapshot) {
                var products = snapshot.val();
                var productId = 1;
    
                if (products) {
                    while (products[productId]) {
                        productId++;
                    }
                }
    
                var productRef = database.ref('products/' + productId);
                var storageRef = firebase.storage().ref('products/' + productId);
    
                var uploadTask = storageRef.put(pimage);
    
                uploadTask.on(
                    'state_changed',
                    function(snapshot) {
                        var progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
                        console.log('Upload is ' + progress + '% done');
                    },
                    function(error) {
                        showAlert('Error Adding Product!', 'danger');
                        return;
                    },
                    function() {
                        document.getElementById('sub').disabled = true;
                        uploadTask.snapshot.ref.getDownloadURL().then(function(downloadURL) {
                            productRef.set({
                                product_id: productId,
                                product_name: pname,
                                product_price: price,
                                product_image: downloadURL,
                                product_type: ptype,
                                product_category: pcategory
                            }, function(error) {
                                if (error) {
                                    showAlert('Error Adding Product!', 'danger');
                                    return;
                                } else {
                                    document.getElementById('sub').disabled = false;
                                    showAlert('Product Successfully Added', 'success');
                                    document.getElementById('pname').value = '';
                                    document.getElementById('price').value = '';
                                    document.getElementById('pimage').value = '';
                                    document.getElementById('ptype').value = '';
                                    document.getElementById('pcategory').value = '';
                                }
                            });
                        });
                    }
                );
            })
            .catch(function(error) {
                showAlert('Error Adding Product!', 'danger');
            });
    }    

    function search() {
        var pid = document.getElementById('pid1').value;
        if (!pid) {
            showAlert('Please enter a valid Product ID!', 'danger');
            return;
        }
        var productRef = database.ref('products/' + pid);
        productRef.once('value')
            .then(function(snapshot) {
                if (snapshot.exists()) {
                    var productData = snapshot.val();
                    document.getElementById('pname1').value = productData.product_name;
                    document.getElementById('price1').value = productData.product_price;
                    document.getElementById('pimage2').style.display = 'block';
                    document.getElementById('gid').style.visibility = 'visible';
                    document.getElementById('pimage2').src = productData.product_image;
                    document.getElementById('pcategory1').value = productData.product_category;
                    document.getElementById('ptype1').value = productData.product_type;
                    document.getElementById('pid3').innerHTML = pid;
                    showAlert('Diplaying Product ID: ' + pid , 'success');
                } else {
                    showAlert('Product with ID ' + pid + ' not found!', 'danger');
                }
            })
            .catch(function(error) {
                showAlert('Product with ID ' + pid + ' not found!', 'danger');
            });
            return false;
    }

    function editproduct(e) {
        e.preventDefault();
        const pid = document.getElementById('pid3').innerText;
        const pname = document.getElementById('pname1').value;
        const price = document.getElementById('price1').value;
        const pcategory = document.getElementById('pcategory1').value;
        const ptype = document.getElementById('ptype1').value;
        var pimageInput = document.getElementById('pimage1');
        if (!pid || !pname || !price || !pcategory || !ptype) {
            showAlert('Please fill in all required inputs!', 'danger');
            return;
        }
        var productRef = database.ref('products/' + pid);
        if (pimageInput.files && pimageInput.files.length > 0) {
            var storageRef = firebase.storage().ref('products/' + pid);
            var uploadTask = storageRef.put(pimageInput.files[0]);
            uploadTask.on('state_changed',
                function (snapshot) {
                    var progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
                    console.log('Upload is ' + progress + '% done');
                },
                function (error) {
                    showAlert('Error Updating Product!', 'danger');
                },
                function () {
                    uploadTask.snapshot.ref.getDownloadURL().then(function (downloadURL) {
                        productRef.update({
                            product_id: pid,
                            product_name: pname,
                            product_price: price,
                            product_image: downloadURL,
                            product_type: ptype,
                            product_category: pcategory
                        }, function (error) {
                            if (error) {
                                showAlert('Error Updating Product!', 'danger');
                            } else {
                                showAlert('Product Updated Successfully!', 'success');
                                document.getElementById('gid').style.visibility = 'hidden';
                                document.getElementById('pid3').innerText = '';
                                document.getElementById('pid1').value = '';
                                document.getElementById('pname1').value = '';
                                document.getElementById('price1').value = '';
                                document.getElementById('pimage1').value = '';
                                document.getElementById('pimage2').style.display = 'none';
                                document.getElementById('ptype1').value = '';
                                document.getElementById('pcategory1').value = '';
                            }
                        });
                    });
                }
            );
        } else {
            productRef.update({
                product_id: pid,
                product_name: pname,
                product_price: price,
                product_type: ptype,
                product_category: pcategory
            }, function (error) {
                if (error) {
                    showAlert('Error Updating Product!', 'danger');
                } else {
                    showAlert('Product Updated Successfully!', 'success');
                    document.getElementById('gid').style.visibility = 'hidden';
                    document.getElementById('pid3').innerText = '';
                    document.getElementById('pid1').value = '';
                    document.getElementById('pname1').value = '';
                    document.getElementById('price1').value = '';
                    document.getElementById('pimage1').value = '';
                    document.getElementById('pimage2').style.display = 'none';
                    document.getElementById('ptype1').value = '';
                    document.getElementById('pcategory1').value = '';
                }
            });
        }
    }

    function deleteproduct(e) {
        e.preventDefault();
        var pid = document.getElementById('pid2').value;
        if (!pid) {
            showAlert('Please enter a valid Product ID', 'danger');
            return;
        }
        var productRef = database.ref('products/' + pid);
        var storageRef = firebase.storage().ref('products/' + pid);
        productRef.once('value')
            .then(function(snapshot) {
                if (!snapshot.exists()) {
                    showAlert('Product with ID ' + pid + ' does not exist', 'danger');
                    return;
                }
                var productData = snapshot.val();
                var productImageURL = productData ? productData.product_image : null;
                return productRef.remove().then(function() {
                    showAlert('Product Successfully Deleted', 'success');
                    document.getElementById('pid2').value = '';
                    if (productImageURL) {
                        return storageRef.delete()
                            .catch(function(error) {
                                showAlert('Error Deleting Product Image', 'danger');
                            });
                    }
                });
            })
            .catch(function(error) {
                showAlert('Error Deleting Product', 'danger');
                console.error('Error deleting product:', error);
            });
    }

    document.getElementById('pimage2').style.display = 'none';
    document.getElementById('gid').style.visibility = 'hidden';
    window.addproduct = addproduct;
    window.editproduct = editproduct;
    window.search = search;
    window.deleteproduct = deleteproduct;
});
