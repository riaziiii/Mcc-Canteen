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

    const categories = ['Breakfast', 'Lunch', 'Appetizer', 'Sandwiches', 'Pasta', 'Drinks'];
    let currentCategory = 'All';

    function update(user, category) {
        const productsRef = firebase.database().ref('products');
        const containerSelector = category === 'All' ? '.row' : `.${category.toLowerCase()} .row`;

        const productsContainer = document.querySelector(containerSelector);

        if (!productsContainer) {
            console.error(`Container not found for category: ${category}`);
            return;
        }

        productsContainer.innerHTML = '';

        productsRef.on('value', (snapshot) => {
            const productsData = snapshot.val();

            Object.keys(productsData).forEach((productId) => {
                const product = productsData[productId];

                if (category === 'All' || product.product_category === category) {
                    const colDiv = document.createElement('div');
                    colDiv.className = 'col-lg-3';

                    const cardDiv = document.createElement('div');
                    cardDiv.className = 'cc card mb-3';
                    cardDiv.setAttribute('data-product-id', productId);
                    cardDiv.setAttribute('onclick', `showProductModal('${productId}')`);

                    const img = document.createElement('img');
                    img.src = product.product_image;
                    img.className = 'ccc card-img-top';
                    img.alt = '...';

                    const cardBodyDiv = document.createElement('div');
                    cardBodyDiv.className = 'card-body';

                    const titleH5 = document.createElement('h5');
                    titleH5.className = 'ct card-title';
                    titleH5.textContent = product.product_name;

                    const priceP = document.createElement('p');
                    priceP.className = 'card-text';
                    priceP.innerHTML = `₱<span>${product.product_price}</span>`;

                    cardBodyDiv.appendChild(titleH5);
                    cardBodyDiv.appendChild(priceP);

                    cardDiv.appendChild(img);
                    cardDiv.appendChild(cardBodyDiv);

                    colDiv.appendChild(cardDiv);
                    productsContainer.appendChild(colDiv);
                }
            });
        });
    }

    function showProductModal(productId) {
        const productRef = firebase.database().ref(`products/${productId}`);

        const existingModal = document.getElementById('ProductModal');
        if (existingModal) {
            existingModal.remove();
        }

        productRef.once('value', (snapshot) => {
            const product = snapshot.val();
            const modal = document.createElement('div');
            modal.className = 'modal fade';
            modal.id = 'productModal';
            modal.tabIndex = -1;

            const modalDialog = document.createElement('div');
            modalDialog.className = 'modal-dialog modal-dialog-centered modal-dialog-scrollable';

            const modalContent = document.createElement('div');
            modalContent.className = 'modal-content';

            const modalHeader = document.createElement('div');
            modalHeader.className = 'modal-header';

            const modalTitle = document.createElement('h5');
            modalTitle.className = 'card-title modal-title';
            modalTitle.textContent = `${product.product_name} #${productId}`;

            const closeButton = document.createElement('button');
            closeButton.type = 'button';
            closeButton.className = 'btn-close';
            closeButton.setAttribute('data-bs-dismiss', 'modal');
            closeButton.setAttribute('aria-label', 'Close');

            modalHeader.appendChild(modalTitle);
            modalHeader.appendChild(closeButton);

            const modalBody = document.createElement('div');
            modalBody.className = 'modal-body';
            modalBody.style.setProperty('padding-top', '0', 'important');

            const totalPriceDisplay = document.createElement('p');
            totalPriceDisplay.id = 'totalPriceDisplay';

            modalBody.appendChild(totalPriceDisplay);

            modalBody.innerHTML += `
            <img src="${product.product_image}" class="img-fluid mx-auto d-block text-center" alt="${product.product_name}" style="max-height: 350px; max-width: 350px; margin-bottom: 20px;">
            <p class="cc zz card-text">${product.product_name}</p>
            <p class="cc zz card-text">₱<span>${product.product_price}</span></p>
            <div class="input-group mb-3" style="max-width:100%">
                <span style="margin-left: 10px; width: 68%;" class="input-group-text" id="quantityLabel">Quantity:</span>
                <button class="btn btn-outline-secondary" id="decrementButton">-</button>
                <input type="text" id="quantityInput" class="form-control text-center" style="max-width: 50px;" value="1" readonly>
                <button class="btn btn-outline-secondary" id="incrementButton">+</button>
            </div>
            <div class="input-group mb-3 wah" style="max-width:95%">
                <p style="margin-left: 10px; width: 100%;" class="cc zz form-control">Total Price: <span class="float-end">₱ <span id="tprice">${product.product_price}</span></span></p>
            </div>
            `;

            const modalFooter = document.createElement('div');
            modalFooter.className = 'modal-footer';

            const closeButtonModal = document.createElement('button');
            closeButtonModal.type = 'button';   
            closeButtonModal.className = 'btn btn-secondary';
            closeButtonModal.setAttribute('data-bs-dismiss', 'modal');
            closeButtonModal.textContent = 'Close';

            const addToCartButton = document.createElement('button');
            addToCartButton.type = 'button';
            addToCartButton.className = 'btn btn-primary';
            addToCartButton.textContent = 'Add to Cart';
            addToCartButton.addEventListener('click', () => {
                const user = auth.currentUser;
                const userUid = user.uid;
            
                const quantity = parseInt(quantityInput.value, 10);
            
                const cartItem = {
                    product_id: product.product_id,
                    quantity: quantity,
                    selected: true
                };
            
                const cartRef = firebase.database().ref(`customers/${userUid}/cart/${productId}`);
                
                cartRef.once('value', (snapshot) => {
                    const existingCartItem = snapshot.val();
            
                    if (existingCartItem) {
                        const updatedQuantity = existingCartItem.quantity + quantity;
            
                        cartRef.update({
                            quantity: updatedQuantity
                        });
                    } else {
                        cartRef.set(cartItem);
                    }
                    showAlert('Added to cart!', 'success');
                    productModal.hide();
                });
            });
            
            modalFooter.appendChild(closeButtonModal);
            modalFooter.appendChild(addToCartButton);

            modalContent.appendChild(modalHeader);
            modalContent.appendChild(modalBody);
            modalContent.appendChild(modalFooter);

            modalDialog.appendChild(modalContent);
            modal.appendChild(modalDialog);

            const productModal = new bootstrap.Modal(modal);
            productModal.show();

            const decrementButton = modalBody.querySelector('#decrementButton');
            const incrementButton = modalBody.querySelector('#incrementButton');
            const quantityInput = modalBody.querySelector('#quantityInput');
            const totalPriceSpan = modalBody.querySelector('#tprice');

            let currentQuantity = 1;

            decrementButton.addEventListener('click', () => {
                currentQuantity = Math.max(1, currentQuantity - 1);
                quantityInput.value = currentQuantity;
                TotalPrice();
            });

            incrementButton.addEventListener('click', () => {
                currentQuantity++;
                quantityInput.value = currentQuantity;
                TotalPrice();
            });

            function TotalPrice() {
                const productPrice = parseFloat(product.product_price);
                const total = currentQuantity * productPrice;
                totalPriceSpan.textContent = total.toFixed(2);
            }
        });
    }
    
    auth.onAuthStateChanged(function (user) {
        if (user) {
            update(user, currentCategory);
            intervalId = setInterval(function () {
                update(user, currentCategory);
            }, 3000);
        } else {
            clearInterval(intervalId);
            window.location.href = '../index.html';
        }
    });

    const tabs = document.querySelectorAll('.nav-link');
    tabs.forEach(tab => {
        tab.addEventListener('click', function (event) {
            currentCategory = event.target.textContent.trim();
            update(auth.currentUser, currentCategory);
        });
    });
    window.showProductModal = showProductModal;
});
 