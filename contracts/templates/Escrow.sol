// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/// @title Escrow
/// @notice Holds AVAX for a job. The payer funds it when deploying. When the work is done the payer
///         (or the arbiter) releases the money to the worker. If it falls through, the worker
///         (or the arbiter) sends it back to the payer.
contract Escrow {
    enum State { Funded, Released, Refunded }

    address public immutable payer;
    address public immutable payee;
    address public immutable arbiter;
    uint256 public immutable amount;
    State public state;

    event Released(address indexed to, uint256 amount);
    event Refunded(address indexed to, uint256 amount);

    error NotAllowed();
    error NotFunded();
    error InvalidSetup();
    error TransferFailed();

    /// @param worker who gets paid on release
    /// @param trustedArbiter neutral third party who can release or refund if the two sides disagree
    constructor(address worker, address trustedArbiter) payable {
        if (msg.value == 0 || worker == address(0) || trustedArbiter == address(0)) revert InvalidSetup();
        payer = msg.sender;
        payee = worker;
        arbiter = trustedArbiter;
        amount = msg.value;
        state = State.Funded;
    }

    function release() external {
        if (msg.sender != payer && msg.sender != arbiter) revert NotAllowed();
        if (state != State.Funded) revert NotFunded();
        state = State.Released;
        emit Released(payee, amount);
        (bool ok, ) = payee.call{value: amount}("");
        if (!ok) revert TransferFailed();
    }

    function refund() external {
        if (msg.sender != payee && msg.sender != arbiter) revert NotAllowed();
        if (state != State.Funded) revert NotFunded();
        state = State.Refunded;
        emit Refunded(payer, amount);
        (bool ok, ) = payer.call{value: amount}("");
        if (!ok) revert TransferFailed();
    }
}
