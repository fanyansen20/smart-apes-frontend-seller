// React
import { useState } from "react";

// Components
import Delivery from "./components/Delivery/Delivery";
import PasswordAndSecurity from "./components/PasswordAndSecurity/PasswordAndSecurity";

// Styles
import classes from "./Settings.module.scss";
import BankAccountList from "./components/BankAccountList";

const TAB_TITLE = [
  // { label: "Profile Settings", component: <div>profile</div> },
  { label: "Delivery Settings", component: <Delivery /> },
  {
    label: "Password and Security",
    component: <PasswordAndSecurity />,
  },
  { label: "Bank Account", component: <BankAccountList /> },
  // {
  //   label: "Notification Settings",
  //   component: <div>Notification Settings</div>,
  // },
];

const Settings = () => {
  const [activeTab, setActiveTab] = useState(0);

  const handleChangeTab = (index) => {
    setActiveTab(index);
  };

  return (
    <div className={classes.container}>
      <div className={classes.title}>Settings</div>
      <div className={classes.content}>
        <div className={classes.tabTitle}>
          {TAB_TITLE.map((item, index) => (
            <p
              onClick={() => handleChangeTab(index)}
              key={index}
              className={
                index === activeTab ? classes.tabTitleActive : undefined
              }
            >
              {item.label}
            </p>
          ))}
        </div>
        <div className={classes.tabContent}>
          {TAB_TITLE[activeTab].component}
        </div>
      </div>
    </div>
  );
};

export default Settings;
