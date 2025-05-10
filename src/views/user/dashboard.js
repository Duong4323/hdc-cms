// Dashboard.js
import React, { useEffect, useState } from 'react';
import { notification, Card, Button } from 'antd';
import { useNavigate } from 'react-router-dom'; // For page redirection
import { getAppointments } from "../../services/appointment"; // Assuming the same API is used

const Dashboard = () => {
  const [upcomingAppointmentsCount, setUpcomingAppointmentsCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate(); // For navigating to the appointments page

  const fetchUpcomingAppointments = async () => {
    setLoading(true);
    try {
      const data = await getAppointments();
      const upcomingAppointments = data.filter(appointment => new Date(appointment.date) > new Date());
      setUpcomingAppointmentsCount(upcomingAppointments.length);
    } catch (err) {
      notification.error({ message: "Lỗi", description: err.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUpcomingAppointments();
  }, []);

  const handleRedirect = () => {
    navigate("/reception/appointments"); // Redirect to appointments page
  };

  const handleRefresh = () => {
    window.location.reload(); // Reload the page to refresh the count
  };

  return (
    <div className="dashboard-container">
  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
    <Card title="Số lượng lịch hẹn" loading={loading} style={{ padding: '20px', width: '25%' }}>
      <div style={{ cursor: 'pointer' }} onClick={handleRedirect}>
        <h3 style={{ fontSize: '24px' }}>{upcomingAppointmentsCount}</h3> {/* Smaller font size */}
      </div>
    </Card>
    <Button 
      type="primary" 
      onClick={handleRefresh} 
      style={{ height: '40px', width: '120px' }} // Adjusted width
    >
      Cập nhật
    </Button>
  </div>
</div>
  );
};

export default Dashboard;
