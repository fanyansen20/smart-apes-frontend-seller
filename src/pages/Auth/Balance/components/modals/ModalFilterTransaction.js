// MUI & Styles
import CloseIcon from "@mui/icons-material/Close";
import { Backdrop, Box, Button, Fade, IconButton, Modal } from "@mui/material";
import classes from "./ModalFilterTransaction.module.scss";

// Components
import SelectSearch from "../../../../../components/SelectSearch/SelectSearch";

// Const
import {
  TRANSACTION_STATUS_OPTIONS,
  TRANSACTION_TYPE_OPTIONS,
} from "../../../../../store/balance/balanceTransactionsSlice";

const ModalFilterTransaction = ({
  openModal,
  handleCloseModal,
  filterType,
  setFilterType,
  filterStatus,
  setFilterStatus,
  getTransactions,
}) => {
  const handleClearFilter = () => {
    setFilterStatus();
    setFilterType();
  };

  const getTransactionTypeException = (transactionType) => {
    const typeException = ["WITHDRAW", "SALE"];
    return typeException.includes(transactionType) ? false : true;
  };

  const handleSelectType = (transactionType) => {
    setFilterType(transactionType);

    // If not withdraw, then transaction status COMPLETED choosed automatically
    const selectedStatus =
      transactionType && getTransactionTypeException(transactionType?.param)
        ? TRANSACTION_STATUS_OPTIONS[1]
        : "";

    setFilterStatus(selectedStatus);
  };

  const handleSubmit = () => {
    getTransactions();
    handleCloseModal();
  };

  return (
    <Modal
      aria-labelledby="transition-modal-title"
      aria-describedby="transition-modal-description"
      open={openModal}
      onClose={handleCloseModal}
      closeAfterTransition
      BackdropComponent={Backdrop}
      BackdropProps={{
        timeout: 500,
      }}
    >
      <Fade className={classes.modal} in={openModal}>
        <Box>
          <section className={classes.header}>
            <p className={classes.modalTitle}>Filter Transactions</p>
            <IconButton onClick={handleCloseModal}>
              <CloseIcon />
            </IconButton>
          </section>
          <section className={classes.content}>
            <label>Transaction Type</label>
            <SelectSearch
              selected={filterType}
              options={TRANSACTION_TYPE_OPTIONS}
              setSelected={handleSelectType}
              placeholder="Select the Transaction Type"
            />
            <label>Transaction Status</label>
            <SelectSearch
              selected={filterStatus}
              inputValue={filterStatus?.label || ""}
              disabled={
                filterType && getTransactionTypeException(filterType?.param)
              }
              options={TRANSACTION_STATUS_OPTIONS}
              setSelected={setFilterStatus}
              placeholder="Select the Transaction Status"
            />
          </section>
          <section className={classes.footer}>
            <Button onClick={handleClearFilter}>Clear Filter</Button>
            <Button onClick={handleSubmit}>Submit</Button>
          </section>
        </Box>
      </Fade>
    </Modal>
  );
};

export default ModalFilterTransaction;
