/**
 * PeopleSoft Workflow Engine - Leave Approval Workflow
 * Simulates PeopleTools Workflow functionality
 */

class LeaveApprovalWorkflow {
  constructor(db) {
    this.db = db;
    this.workflowName = 'LEAVE_APPROVAL_WORKFLOW';
  }

  // Define workflow states
  getWorkflowStates() {
    return {
      'DRAFT': { allowedActions: ['SUBMIT'], nextStates: ['PENDING'] },
      'PENDING': { allowedActions: ['APPROVE', 'REJECT'], nextStates: ['APPROVED', 'REJECTED'] },
      'APPROVED': { allowedActions: ['COMPLETE'], nextStates: ['COMPLETED'] },
      'REJECTED': { allowedActions: ['RESUBMIT'], nextStates: ['DRAFT'] },
      'COMPLETED': { allowedActions: [], nextStates: [] }
    };
  }

  // Check if action is allowed in current state
  isActionAllowed(currentState, action) {
    const states = this.getWorkflowStates();
    const stateConfig = states[currentState];
    return stateConfig && stateConfig.allowedActions.includes(action);
  }

  // Get next valid states from current state
  getNextStates(currentState) {
    const states = this.getWorkflowStates();
    return states[currentState] ? states[currentState].nextStates : [];
  }

  // Transition workflow to new state
  async transition(leaveId, currentState, action, performedBy, comments = null) {
    // Validate action is allowed
    if (!this.isActionAllowed(currentState, action)) {
      throw new Error(`Action '${action}' not allowed in state '${currentState}'`);
    }

    // Determine new state
    let newState;
    switch (action) {
      case 'SUBMIT':
        newState = 'PENDING';
        break;
      case 'APPROVE':
        newState = 'APPROVED';
        break;
      case 'REJECT':
        newState = 'REJECTED';
        break;
      case 'COMPLETE':
        newState = 'COMPLETED';
        break;
      case 'RESUBMIT':
        newState = 'DRAFT';
        break;
      default:
        throw new Error(`Unknown action: ${action}`);
    }

    // Validate transition
    const allowedStates = this.getNextStates(currentState);
    if (!allowedStates.includes(newState)) {
      throw new Error(`Cannot transition from '${currentState}' to '${newState}'`);
    }

    // Update leave request status
    const updateFields = {
      'DRAFT': 'PENDING',
      'PENDING': action === 'APPROVE' ? 'APPROVED' : 'REJECTED',
      'REJECTED': 'DRAFT',
      'APPROVED': 'COMPLETED'
    };

    const newStatus = updateFields[currentState] || currentState;
    
    await this.db.run(
      `UPDATE LEAVE_REQUESTS 
       SET STATUS = ?, 
           APPROVED_BY = ?,
           APPROVED_DATE = ?,
           APPROVER_COMMENTS = ?
       WHERE LEAVE_ID = ?`,
      [
        newStatus,
        performedBy,
        new Date(),
        comments,
        leaveId
      ]
    );

    // Log workflow history
    await this.db.run(
      `INSERT INTO WORKFLOW_HISTORY (WORKFLOW_NAME, RECORD_ID, FROM_STATE, TO_STATE, ACTION, PERFORMED_BY, COMMENTS, TIMESTAMP)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        this.workflowName,
        leaveId.toString(),
        currentState,
        newState,
        action,
        performedBy,
        comments,
        new Date()
      ]
    );

    return {
      success: true,
      leaveId,
      previousState: currentState,
      newState,
      action,
      performedBy
    };
  }

  // Get workflow history for a leave request
  async getWorkflowHistory(leaveId) {
    const history = await this.db.all(
      `SELECT * FROM WORKFLOW_HISTORY 
       WHERE WORKFLOW_NAME = ? AND RECORD_ID = ? 
       ORDER BY TIMESTAMP ASC`,
      [this.workflowName, leaveId.toString()]
    );
    return history;
  }

  // Get current state of leave request
  async getCurrentState(leaveId) {
    const leave = await this.db.get(
      'SELECT STATUS FROM LEAVE_REQUESTS WHERE LEAVE_ID = ?',
      [leaveId]
    );
    return leave ? leave.STATUS : null;
  }
}

module.exports = LeaveApprovalWorkflow;