document.addEventListener("DOMContentLoaded", () => {

    const container = document.getElementById("dynamic-blocks-container");
    const addBlockBtn = document.getElementById("add-block-btn");
    const blockTpl = document.getElementById("block-template");
    const rowTpl = document.getElementById("row-template");


    // Sync heading and unit data to all rows inside block
    const syncBlockData = (blockEl) => {

        const headerId = blockEl.querySelector(".heading-select")?.value || "";
        const unit = blockEl.querySelector(".unit-select")?.value || "";

        blockEl.querySelectorAll(".dynamic-row").forEach(row => {

            row.querySelector(".row-header-id").value = headerId;

            row.querySelector(".row-header-unit-id").value = unit;

        });
    };


    // Create new row
    const createRow = (blockEl) => {

        const row = rowTpl.content.firstElementChild.cloneNode(true);

        const headerId =
            blockEl.querySelector(".heading-select")?.value || "";

        const unit =
            blockEl.querySelector(".unit-select")?.value || "";


        row.querySelector(".row-header-id").value = headerId;

        row.querySelector(".row-header-unit-id").value = unit;


        return row;
    };


    // Copy previous row data
    const copyPreviousRow = async (prevRow, newRow) => {

        if (!prevRow) return;


        const productId =
            prevRow.querySelector(".product-select").value;


        const productSelect =
            newRow.querySelector(".product-select");


        productSelect.value = productId;


        await loadProductDropdowns(
            productSelect.value,
            newRow.querySelector(".uom-select"),
            newRow.querySelector(".thickness-select")
        );


        newRow.querySelector(".uom-select").value =
            prevRow.querySelector(".uom-select").value;


        newRow.querySelector(".thickness-select").value =
            prevRow.querySelector(".thickness-select").value;


        newRow.querySelector(".color-select").value =
            prevRow.querySelector(".color-select").value;


        newRow.querySelector('input[name="quotation_item_des[]"]').value =
            prevRow.querySelector('input[name="quotation_item_des[]"]').value;

        newRow.querySelector('input[name="width[]"]').value =
            prevRow.querySelector('input[name="width[]"]').value;




        newRow.querySelector('input[name="rate[]"]').value =
            prevRow.querySelector('input[name="rate[]"]').value;


    };


    // Create block
    const createBlock = () => {

        const fragment = blockTpl.content.cloneNode(true);

        const blockEl =
            fragment.querySelector(".dynamic-block-item");


        const rowsContainer =
            blockEl.querySelector(".rows-container");


        rowsContainer.appendChild(
            createRow(blockEl)
        );


        return fragment;
    };


    // Add new block
    addBlockBtn.addEventListener("click", () => {

        container.appendChild(
            createBlock()
        );

    });



    // Block actions
    container.addEventListener("click", async (e) => {


        const blockEl =
            e.target.closest(".dynamic-block-item");


        if (!blockEl) return;


        // Add row
        if (e.target.matches(".add-row-btn")) {

            const rowsContainer =
                blockEl.querySelector(".rows-container");

            let rowCount = prompt(
                "How many rows do you want to add?"
            );

            // User clicked Cancel
            if (rowCount === null) {
                return;
            }

            rowCount = Number(rowCount);

            // Validate input
            if (
                !Number.isInteger(rowCount) ||
                rowCount < 1 ||
                rowCount > 50
            ) {
                alert("Please enter a valid number between 1 and 50.");
                return;
            }

            // Add requested number of rows
            for (let i = 0; i < rowCount; i++) {

                const previousRow =
                    rowsContainer.lastElementChild;

                const newRow =
                    createRow(blockEl);

                rowsContainer.appendChild(newRow);

                await copyPreviousRow(
                    previousRow,
                    newRow
                );
                updateQuantityFields(newRow);
            }

            // Sync heading and unit
            syncBlockData(blockEl);
        }


        // Remove row
        if (e.target.matches(".remove-row-btn")) {


            const row =
                e.target.closest(".dynamic-row");


            const rows =
                blockEl.querySelectorAll(".dynamic-row");


            if (rows.length > 1) {

                row.remove();

            }

        }



        // Remove block
        if (e.target.matches(".remove-block-btn")) {


            const blocks =
                container.querySelectorAll(".dynamic-block-item");


            if (blocks.length > 1) {

                blockEl.remove();

            }

        }

    });



    // Heading / Unit change
    container.addEventListener("change", (e) => {


        if (
            e.target.matches(".heading-select") ||
            e.target.matches(".unit-select")
        ) {


            const blockEl =
                e.target.closest(".dynamic-block-item");


            syncBlockData(blockEl);

        }

    });



    if (document.getElementById("quoatationCreateForm")) {
        container.appendChild(
            createBlock()
        );
    }

});