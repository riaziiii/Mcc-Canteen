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

    function update(user) {
        const ordersRef = database.ref('orders');

        ordersRef.once('value')
            .then(snapshot => {
                const orders = snapshot.val();
                const tableBody = document.getElementById('orderTable').getElementsByTagName('tbody')[0];
                tableBody.innerHTML = '';

                for (const orderId of Object.keys(orders).reverse()) {
                    const order = orders[orderId];
                    displayOrderDetails(order, tableBody);
                }
            })
            .catch(error => {
                console.error('Error fetching orders:', error);
            });
    }

    function displayOrderDetails(order, tableBody) {
        const row = tableBody.insertRow();
        const orderIdCell = row.insertCell(0);
        const customerIdCell = row.insertCell(1);
        const orderDateCell = row.insertCell(2);
        const orderTimeCell = row.insertCell(3);
        const totalPriceCell = row.insertCell(4);
        const statusCell = row.insertCell(5);

        const orderIdLink = document.createElement('a');
        orderIdLink.href = '#';
        orderIdLink.textContent = '#' + order.order_id;
        orderIdCell.appendChild(orderIdLink);

        customerIdCell.textContent = order.user_id;
        orderDateCell.textContent = order.order_date;
        orderTimeCell.textContent = order.order_time;
        totalPriceCell.textContent = order.order_tprice;

        const statusSelect = document.createElement('select');
        statusSelect.classList.add('form-select', 'form-select-sm');
        const statusOptions = ['Ready', 'Pending', 'Rejected', 'Completed'];

        for (const option of statusOptions) {
            const optionElement = document.createElement('option');
            optionElement.textContent = option;
            statusSelect.appendChild(optionElement);
        }

        statusSelect.value = order.status;
        statusCell.appendChild(statusSelect);

        statusSelect.addEventListener('change', function () {
            const newStatus = statusSelect.value;
            updateOrderStatus(order.order_id, newStatus);
        });

        orderIdLink.addEventListener('click', function () {
            showOrderModal(order.order_id);
        });
    }

    function showOrderModal(orderId) {
        const orderRef = database.ref(`orders/${orderId}`);

        const existingModal = document.getElementById('OrderModal');
        if (existingModal) {
            existingModal.remove();
        }

        orderRef.once('value', (snapshot) => {
            const order = snapshot.val();
            const modal = document.createElement('div');
            modal.className = 'modal fade';
            modal.id = 'OrderModal';
            modal.tabIndex = -1;

            const modalDialog = document.createElement('div');
            modalDialog.className = 'modal-dialog modal-dialog-centered modal-dialog-scrollable';

            const modalContent = document.createElement('div');
            modalContent.className = 'modal-content';

            const modalHeader = document.createElement('div');
            modalHeader.className = 'modal-header';

            const modalTitle = document.createElement('h5');
            modalTitle.className = 'modal-title';
            modalTitle.textContent = `Order Details - #${orderId}`;

            const closeButton = document.createElement('button');
            closeButton.type = 'button';
            closeButton.className = 'btn-close';
            closeButton.setAttribute('data-bs-dismiss', 'modal');
            closeButton.setAttribute('aria-label', 'Close');

            modalHeader.appendChild(modalTitle);
            modalHeader.appendChild(closeButton);

            const modalBody = document.createElement('div');
            modalBody.className = 'modal-body';

            modalBody.innerHTML = `
                <p>User ID: ${order.user_id}</p>
                <p>Order Date: ${order.order_date}</p>
                <p>Order Time: ${order.order_time}</p>

                <h6>Order Items:</h6>
                <ul>
                ${order.items.map(item => `<li>${item.product_quantity}x ${item.product_name} - ₱${Number(item.product_price).toFixed(2)} - ₱${(item.product_quantity * Number(item.product_price)).toFixed(2)}</li>`).join('')}
                </ul>
                <p><strong>Total Price:</strong> ₱${order.order_tprice}</p>
            `;

            const modalFooter = document.createElement('div');
            modalFooter.className = 'modal-footer';

            const closeButtonModal = document.createElement('button');
            closeButtonModal.type = 'button';
            closeButtonModal.className = 'btn btn-secondary';
            closeButtonModal.setAttribute('data-bs-dismiss', 'modal');
            closeButtonModal.textContent = 'Close';

            modalFooter.appendChild(closeButtonModal);

            modalContent.appendChild(modalHeader);
            modalContent.appendChild(modalBody);
            modalContent.appendChild(modalFooter);

            modalDialog.appendChild(modalContent);
            modal.appendChild(modalDialog);

            const orderModal = new bootstrap.Modal(modal);
            orderModal.show();
        });
    }

    function updateOrderStatus(orderId, newStatus) {
        const orderRef = database.ref('orders').child(orderId);

        orderRef.update({ status: newStatus })
            .then(() => {
            })
            .catch(error => {
                console.error('Error updating order status:', error);
            });
    }

    auth.onAuthStateChanged(function (user) {
        if (user) {
            update(user);
            intervalId = setInterval(function () {
                update(user);
            }, 10000)
        } else {
            clearInterval(intervalId);
            window.location.href = '../index.html';
        }
    });
});
