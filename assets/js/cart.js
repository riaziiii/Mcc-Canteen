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
    var intervalId;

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

    function updateSelectAll(user, selectAllCheckbox) {
        const cartRef = database.ref('customers/' + user.uid + '/cart');
        cartRef.once('value', function (snapshot) {
            const cartItems = snapshot.val();
            if (cartItems) {
                Object.keys(cartItems).forEach(function (key) {
                    const cartItem = cartItems[key];
                    updateSelection(user.uid, key, selectAllCheckbox.checked);
                });
            }
        });
    }

    const selectAllCheckbox = document.getElementById('selectAll');
    if (selectAllCheckbox) {
        selectAllCheckbox.addEventListener('change', function () {
            auth.onAuthStateChanged(function (user) {
                if (user) {
                    updateSelectAll(user, selectAllCheckbox);
                }
            });
        });
    }
    
    function update(user) {
        const cartRef = database.ref('customers/' + user.uid + '/cart');
        cartRef.on('value', function (snapshot) {
            const cartItems = snapshot.val();
            if (cartItems) {
                const cartContainer = document.querySelector('.cart-items');
                cartContainer.innerHTML = '';
                let totalPrice = 0;
                let selectedItemCount = 0;
    
                Object.keys(cartItems).forEach(function (key) {
                    const cartItem = cartItems[key];
                    const product_id = cartItem.product_id;
                    const quantity = cartItem.quantity;
                    const productRef = database.ref('products/' + product_id);
                    productRef.once('value', function (productSnapshot) {
                        const productDetails = productSnapshot.val();
                        if (productDetails) {
                            const productImage = productDetails.product_image;
                            const productName = productDetails.product_name;
                            const productPrice = productDetails.product_price;
                            const itemTotal = parseFloat(productPrice) * parseInt(quantity);
    
                            const cartItemDiv = document.createElement('div');
                            cartItemDiv.classList.add('cart-item', 'd-flex', 'align-items-center', 'mb-3');
                            cartItemDiv.setAttribute('data-product-price', productPrice);
    
                            const checkboxDiv = document.createElement('div');
                            checkboxDiv.classList.add('form-check');
                            checkboxDiv.innerHTML = `
                                <input class="form-check-input" type="checkbox" id="itemCheckbox${key}" ${cartItem.selected ? 'checked' : ''}>
                                <label class="form-check-label" for="itemCheckbox${key}"></label>
                            `;
                            const checkbox = checkboxDiv.querySelector('.form-check-input');
                            checkbox.addEventListener('change', function () {
                                const selected = this.checked;
                                updateSelection(user.uid, key, selected);
                            });
    
                            cartItemDiv.appendChild(checkboxDiv);
    
                            const imgDiv = document.createElement('div');
                            imgDiv.innerHTML = `<img src="${productImage}" alt="Product Image" class="product-image">`;
                            cartItemDiv.appendChild(imgDiv);
    
                            const detailsDiv = document.createElement('div');
                            detailsDiv.classList.add('product-details', 'ms-2');
                            detailsDiv.innerHTML = `
                                <p class="product-name">${productName}</p>
                                <p class="product-price">₱${productPrice}</p>
                            `;
                            cartItemDiv.appendChild(detailsDiv);
    
                            const controlsDiv = document.createElement('div');
                            controlsDiv.classList.add('quantity-controls', 'd-flex', 'align-items-center', 'ms-auto');
                            controlsDiv.innerHTML = `
                                <button class="btn btn-sm btn-outline-danger me-2 delete-btn" data-key="${key}">
                                    <i class="bi bi-trash"></i>
                                </button>
                                <button class="btn btn-sm btn-outline-primary me-2 minus-btn" data-key="${key}">
                                    -
                                </button>
                                <span class="quantity">${quantity}</span>
                                <button class="btn btn-sm btn-outline-primary ms-2 plus-btn" data-key="${key}">
                                    +
                                </button>
                            `;
                            cartItemDiv.appendChild(controlsDiv);
    
                            const deleteBtn = cartItemDiv.querySelector('.delete-btn');
                            deleteBtn.addEventListener('click', function () {
                                const itemKey = this.getAttribute('data-key');
                                deleteCartItem(user.uid, itemKey);
                            });
    
                            const minusBtn = cartItemDiv.querySelector('.minus-btn');
                            const plusBtn = cartItemDiv.querySelector('.plus-btn');
    
                            minusBtn.addEventListener('click', function () {
                                const itemKey = this.getAttribute('data-key');
                                updateQuantity(user.uid, itemKey, -1);
                            });
    
                            plusBtn.addEventListener('click', function () {
                                const itemKey = this.getAttribute('data-key');
                                updateQuantity(user.uid, itemKey, 1);
                            });
    
                            cartContainer.appendChild(cartItemDiv);
    
                            if (cartItem.selected) {
                                totalPrice += itemTotal;
                                selectedItemCount += 1;
                            }
                        }
                    });
                });
    
                const totalAmountSpan = document.getElementById('totalAmount');
                totalAmountSpan.textContent = totalPrice.toFixed(2);
                const reviewOrderBtn = document.getElementById('checkoutBtn');
                if (selectedItemCount === 0) {
                    reviewOrderBtn.textContent = 'Order Review';
                } else {
                    reviewOrderBtn.textContent = `Order Review (${selectedItemCount})`;
                }
                reviewOrderBtn.disabled = (selectedItemCount === 0);
            } else {
                const cartContainer = document.querySelector('.cart-items');
                cartContainer.innerHTML = '<p>No items in the cart!</p>';
                const totalAmountSpan = document.getElementById('totalAmount');
                totalAmountSpan.textContent = '0.00';
                const reviewOrderBtn = document.getElementById('checkoutBtn');
                reviewOrderBtn.textContent = 'Order Review';
                reviewOrderBtn.disabled = true;
            }
        });
    }

    function updateSelection(userId, itemKey, selected) {
        const cartRef = database.ref('customers/' + userId + '/cart/' + itemKey);
        cartRef.update({ selected: selected })
            .then(function () {
            })
    }

    function updateQuantity(userId, itemKey, change) {
        const cartRef = database.ref('customers/' + userId + '/cart/' + itemKey);
        cartRef.once('value', function (snapshot) {
            const currentQuantity = snapshot.val().quantity;
            const newQuantity = Math.max(1, currentQuantity + change);

            cartRef.update({ quantity: newQuantity })
                .then(function () {
                });
        });
    }

    function deleteCartItem(userId, itemKey) {
        const cartRef = database.ref('customers/' + userId + '/cart/' + itemKey);
        cartRef.remove()
            .then(function () {
            })
    }

    function updateOrderReview(user) {
        const selectedItemsList = document.getElementById('selectedItemsList');
        const orderTotalAmountSpan = document.getElementById('orderTotalAmount');
        const orderTimeInput = document.getElementById('orderTime');
        const orderButton = document.querySelector('#OrderReview button.btn-primary');
    
        const cartRef = database.ref('customers/' + user.uid + '/cart');
        cartRef.once('value', function (snapshot) {
            const cartItems = snapshot.val();
    
            if (cartItems) {
                selectedItemsList.innerHTML = '';
                let totalPrice = 0;
    
                Object.keys(cartItems).forEach(function (key) {
                    const cartItem = cartItems[key];
    
                    if (cartItem.selected) {
                        const product_id = cartItem.product_id;
                        const quantity = cartItem.quantity;
                        const productRef = database.ref('products/' + product_id);
    
                        productRef.once('value', function (productSnapshot) {
                            const productDetails = productSnapshot.val();
    
                            if (productDetails) {
                                const productName = productDetails.product_name;
                                const productPrice = parseFloat(productDetails.product_price);
                                const itemTotal = productPrice * quantity;
    
                                const listItem = document.createElement('li');
                                listItem.classList.add('list-group-item', 'd-flex', 'justify-content-between', 'align-items-center');
                                listItem.innerHTML = `
                                    <div>
                                        <span>${quantity}x ${productName}</span>
                                        <small class="text-muted ms-2">₱${productPrice.toFixed(2)}</small>
                                    </div>
                                    <span class="badge bg-primary rounded-pill">₱${itemTotal.toFixed(2)}</span>
                                `;
    
                                selectedItemsList.appendChild(listItem);
                                totalPrice += itemTotal;
                            }
                        });
                    }
                });
    
                orderTotalAmountSpan.textContent = `₱${totalPrice.toFixed(2)}`;

                const storedOrderTime = localStorage.getItem('orderTime');
                if (storedOrderTime) {
                    orderTimeInput.value = storedOrderTime;
                }

                const isOrderTimeSet = !!orderTimeInput.value;
                orderButton.disabled = !isOrderTimeSet;

                orderTimeInput.addEventListener('input', function () {
                    localStorage.setItem('orderTime', orderTimeInput.value);
                    const isOrderTimeSet = !!orderTimeInput.value;
                    orderButton.disabled = !isOrderTimeSet;
                });
    
                orderTimeInput.addEventListener('change', function () {
                    localStorage.setItem('orderTime', orderTimeInput.value);
                    const isOrderTimeSet = !!orderTimeInput.value;
                    orderButton.disabled = !isOrderTimeSet;
                });
            }
        });
    }

    function placeOrder(user) {
        const cartRef = database.ref('customers/' + user.uid + '/cart');
        const ordersRef = database.ref('orders');
        const serverTimeOffsetRef = firebase.database().ref('/.info/serverTimeOffset');
    
        serverTimeOffsetRef.once('value')
            .then(function (offsetData) {
                const serverTimeOffset = offsetData.val();
                const serverTime = Date.now() + serverTimeOffset;

                const orderCountRef = database.ref('orderCount');
                orderCountRef.transaction(function (currentCount) {
                    return (currentCount || 0) + 1;
                }, function (error, committed, snapshot) {
                    if (error) {
                        showAlert('Error generating order ID. Please try again.', 'danger');
                        return;
                    }
    
                    const newOrderID = snapshot.val();
                    const options = {
                        month: 'numeric',
                        day: 'numeric',
                        year: 'numeric',
                        hour: 'numeric',
                        minute: 'numeric',
                        second: 'numeric',
                        hour12: true
                    };
    
                    const formattedServerTime = new Date(serverTime).toLocaleString(undefined, options);
    
                    cartRef.once('value', function (snapshot) {
                        const cartItems = snapshot.val();
    
                        if (cartItems) {
                            const orderItems = [];
                            let orderTotalPrice = 0;
    
                            Object.keys(cartItems).forEach(function (key, index) {
                                const cartItem = cartItems[key];
    
                                if (cartItem.selected) {
                                    const product_id = cartItem.product_id;
                                    const quantity = cartItem.quantity;
                                    const productRef = database.ref('products/' + product_id);
    
                                    productRef.once('value', function (productSnapshot) {
                                        const productDetails = productSnapshot.val();
    
                                        if (productDetails) {
                                            const itemTotalPrice = parseFloat(productDetails.product_price) * quantity;
    
                                            const orderItem = {
                                                item_id: index,
                                                product_id: product_id,
                                                product_image: productDetails.product_image,
                                                product_name: productDetails.product_name,
                                                product_price: productDetails.product_price,
                                                product_tprice: itemTotalPrice.toFixed(2),
                                                product_quantity: quantity,
                                            };
    
                                            orderItems.push(orderItem);
                                            orderTotalPrice += itemTotalPrice;
                                        }
                                    });
                                }
                            });
    
                            const orderDetails = {
                                status: "Pending",
                                order_id: newOrderID,
                                order_date: formattedServerTime,
                                order_time: localStorage.getItem('orderTime') || '',
                                order_tprice: orderTotalPrice.toFixed(2),
                                user_id: user.uid,
                                items: orderItems,
                            };
    
                            const newOrderRef = ordersRef.child(newOrderID);
                            newOrderRef.set(orderDetails)
                                .then(function () {
                                    const customerOrderRef = database.ref('customers/' + user.uid + '/orders/' + newOrderID);
                                    customerOrderRef.set({ order_id: newOrderID });
                                    cartRef.remove();
                                    localStorage.removeItem('orderTime');
                                    const orderTimeInput = document.getElementById('orderTime');
                                    if (orderTimeInput) {
                                        orderTimeInput.value = '';
                                        orderTimeInput.dispatchEvent(new Event('input'));
                                        orderTimeInput.dispatchEvent(new Event('change'));
                                    }
                                    showAlert('Order placed successfully! redirecting you to my order page...', 'success');
                                    setTimeout(function() {
                                        window.location.href = 'order.html';
                                    }, 2000);
                                    const orderModal = document.getElementById('OrderReview');
                                    if (orderModal) {
                                        orderModal.classList.remove('show');
                                        orderModal.style.display = 'none';
                                        document.body.classList.remove('modal-open');
                                        const modalBackdrop = document.querySelector('.modal-backdrop');
                                        if (modalBackdrop) {
                                            modalBackdrop.remove();
                                        }
                                    }
                                })
                                .catch(function (error) {
                                    showAlert('Error placing order. Please try again.', 'danger');
                                });
                        }
                    });
                });
            })
    }    

    const orderButton = document.querySelector('#OrderReview button.btn-primary');
    orderButton.addEventListener('click', function () {
        auth.onAuthStateChanged(function (user) {
            if (user) {
                placeOrder(user);
            }
        });
    });
    
    auth.onAuthStateChanged(function (user) {
        if (user) {
            update(user);
            updateOrderReview(user);
            intervalId = setInterval(function () {
                update(user);
                updateOrderReview(user);
            }, 3000)
        } else {
            clearInterval(intervalId);
            window.location.href = '../index.html';
        }
    });
});
