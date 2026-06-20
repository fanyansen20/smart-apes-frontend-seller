import numeral from "numeral";
import React, { useCallback, useEffect, useState } from "react";
import { useSelector } from "react-redux";

//Axios
import { axiosInstance } from "../../../config/api";

// Helper
import { getBalance } from "../../../api/balance/getBalance";
import { getProcessingRequest } from "../../../api/withdraw/getProcessingRequest";

//Chart
// import Chart from "chart.js/auto";
import "chart.js/auto";

import Home from "./Home";

//Images
import { ReactComponent as Physical } from "../../../assets/icons/work.svg";
// import { ReactComponent as Digital } from "../../../assets/icons/document.svg";
// import { ReactComponent as Course } from "../../../assets/icons/video.svg";
// import { ReactComponent as Tuition } from "../../../assets/icons/tuition.svg";
import DummyImg1 from "../../../assets/images/seller-central-1.png";
import DummyImg2 from "../../../assets/images/seller-central-2.png";

const Dashboard = () => {
  const userData = useSelector((store) => store.auth);
  const [orderCards, setOrderCards] = useState([
    {
      label: "Physical Products",
      icon: <Physical />,
      url: "physical_product",
      newOrder: 0,
      active: false,
      desc: "Start sell the Physical Products. Some examples of physical goods are erasers, pens, notebooks, etc.",
    },
    // {
    //   label: "DIGITAL GOODS",
    //   icon: <Digital />,
    //   url: "digital_product",
    //   count: "0",
    //   active: false,
    // },
    // {
    //   label: "ONLINE TUITION",
    //   icon: <Tuition />,
    //   url: "tuition",
    //   count: "0",
    //   active: false,
    // },
    // {
    //   label: "Online Courses",
    //   icon: <Course />,
    //   url: "course",
    //   count: "0",
    //   active: false,
    //   desc: "Launch and sell your first course and be tutor of your Online Course. You also can Create, Edit and Manage your course anytime.",
    // },
  ]);
  const [helpCentre] = useState([
    {
      image: DummyImg1,
      title: "How to Mass Add Product faster than you think!",
      details: "SELLER • 15 Sep 2022 ",
    },
    {
      image: DummyImg2,
      title: "Create your own Coupon Discount for your store",
      details: "SELLER • 15 Sep 2022 ",
    },
    {
      image: DummyImg1,
      title: "How to Mass Add Product faster than you think!",
      details: "SELLER • 15 Sep 2022 ",
    },
    {
      image: DummyImg2,
      title: "Create your own Coupon Discount for your store",
      details: "SELLER • 15 Sep 2022 ",
    },
    {
      image: DummyImg1,
      title: "How to Mass Add Product faster than you think!",
      details: "SELLER • 15 Sep 2022 ",
    },
    {
      image: DummyImg2,
      title: "Create your own Coupon Discount for your store",
      details: "SELLER • 15 Sep 2022 ",
    },
  ]);
  const [open, setOpen] = useState(false);
  const [balance, setBalance] = useState(0);
  const [activeWithdrawal, setActiveWithDrawal] = useState(true);
  const [stock, setStock] = useState();
  const [stockPage, setStockPage] = useState(1);
  const handleOpen = () => setOpen(true);
  const handleClose = () => setOpen(false);

  // Handle change stock page
  const handleChangeStockPage = (event, value) => {
    setStockPage(value);
  };

  // Handle redirect to orders page
  const handleRedirectOrder = (param) => {
    localStorage.setItem("ordersParam", param);
  };

  // Get shop balance
  const getShopBalance = async () => {
    const balanceData = await getBalance(userData.shopData.id);

    if (balanceData.status !== 200) {
      return;
    }

    // Format balance into 2 decimals
    const balance = numeral(balanceData.data?.balance).format("0.00");

    setBalance(balance);
  };

  const getProcessingWithdraw = async () => {
    await getProcessingRequest(userData.shopData.id)
      .then((res) => res.data.id && setActiveWithDrawal(true))
      .catch((err) => {
        err.response.status === 404
          ? setActiveWithDrawal(false)
          : setActiveWithDrawal(true);
      });
  };

  // Get stock
  const getStock = async () => {
    try {
      // Get shop id from localstorage
      let shopData = JSON.parse(localStorage?.shopData || {});
      const { data } = await axiosInstance.get(
        `/shops/${shopData.id}/products/inventory?page=${stockPage}&limit=5`
      );

      setStock(data);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    getStock();
    getProcessingWithdraw();
  }, [stockPage]); //eslint-disable-line

  // Set Product Type
  const setProductType = useCallback(async () => {
    try {
      // Set active type
      const type = [
        "physical_product",
        /*"digital_product", "tuition",*/ "course",
      ];

      // Get new order data
      let newOrders = {
        physical_product: 0,
        course: 0,
      };

      const res = await axiosInstance.get(`/shop-orders/count/ongoing`);

      newOrders = {
        ...newOrders,
        physical_product: res.data.physical ?? 0,
        course: res.data.course ?? 0,
        tuition: res.data.tuition ?? 0,
        digital_product: res.data.digital ?? 0,
      };

      const typeData = JSON.parse(localStorage?.shopData || {});
      let _orderCards = [...orderCards];
      type.forEach((item, index) => {
        _orderCards[index].active = typeData[`is_selling_${item}`];
        _orderCards[index].newOrder = newOrders[item];
      });

      setOrderCards(_orderCards);
    } catch (error) {
      console.error(error);
    }
  }, [orderCards]);

  useEffect(() => {
    getShopBalance();
    setProductType();
  }, []); //eslint-disable-line

  useEffect(() => {
    document.body.style.overflowY = "auto";
  });

  return (
    <Home
      orderCards={orderCards}
      open={open}
      handleOpen={handleOpen}
      handleClose={handleClose}
      handleRedirectOrder={handleRedirectOrder}
      balance={balance}
      activeWithdrawal={activeWithdrawal}
      getShopBalance={getShopBalance}
      getProcessingWithdraw={getProcessingWithdraw}
      helpCentre={helpCentre}
      stock={stock}
      stockPage={stockPage}
      handleChangeStockPage={handleChangeStockPage}
    />
  );
};

export default Dashboard;
