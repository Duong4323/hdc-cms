import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Form, Input, Button, Checkbox, notification } from "antd";
import { loginUser } from "../../services/authService";
import styles from "./Login.module.css";

const Login = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const onFinish = async (values) => {
    setLoading(true);
    try {
      const data = await loginUser(values);

      if (data.token) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("role", data.user.role);

        notification.success({
          message: "Thông báo",
          description: "Đăng nhập thành công!",
        });

        switch (data.user.role) {
          case 1:
            navigate("/admin");
            window.location.reload();
            // navigate("/admin/users");
            break;
          case 2:
            navigate("/reception");
            window.location.reload();
            break;
          default:
            notification.warning({
              message: "Cảnh báo",
              description: "Vai trò không xác định!",
            });
        }
      }
    } catch (errMessage) {
      notification.error({
        message: "Lỗi",
        description: errMessage,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles["login-wrapper"]}>
      <div className={styles["login-box"]}>
        <h2 className={styles["login-title"]}>Đăng nhập</h2>
        <Form
          name="login"
          initialValues={{ remember: true }}
          onFinish={onFinish}
          layout="vertical"
        >
          <Form.Item
            label="Email"
            name="email"
            rules={[{ required: true, message: "Vui lòng nhập số email!" }]}
          >
            <Input placeholder="" className={styles.input} />
          </Form.Item>

          <Form.Item
            label="Mật khẩu"
            name="password"
            rules={[{ required: true, message: "Vui lòng nhập mật khẩu!" }]}
          >
            <Input.Password placeholder="••••••••••" className={styles.input} />
          </Form.Item>

          <Form.Item name="remember" valuePropName="checked">
            <Checkbox>Ghi nhớ</Checkbox>
          </Form.Item>

          <Form.Item>
            <Button
              htmlType="submit"
              loading={loading}
              className={styles["login-button"]}
              block
            >
              ĐĂNG NHẬP
            </Button>
          </Form.Item>
        </Form>
      </div>
    </div>
  );
};

export default Login;
