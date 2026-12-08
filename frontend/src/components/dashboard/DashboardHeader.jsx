import { Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";

export default function DashboardHeader() {
  const reduceMotion = useReducedMotion();

  return (
    <header className="as-dashboard-header">

      <div className="as-dashboard-heading">
        <h1>Dashboard</h1>

        <p>Your AI engineering command center.</p>
      </div>

      <motion.div
        whileHover={
          reduceMotion ? {} : { scale: 1.04 }
        }
        whileTap={
          reduceMotion ? {} : { scale: 0.96 }
        }
      >
        <Link
          to="/new-analysis"
          className="as-primary-button"
        >
          <Plus size={19} />
          <span>New Analysis</span>
        </Link>
      </motion.div>

    </header>
  );
}