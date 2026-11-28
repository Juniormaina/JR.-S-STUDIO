// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/// @title Greeter
/// @notice The "hello world" of smart contracts: store a message on-chain and change it later.
contract Greeter {
    /// The message anyone can read for free.
    string public greeting;
    /// The last address that changed the message.
    address public lastUpdater;

    event GreetingChanged(address indexed by, string newGreeting);

    constructor(string memory initialGreeting) {
        greeting = initialGreeting;
        lastUpdater = msg.sender;
        emit GreetingChanged(msg.sender, initialGreeting);
    }

    /// Writing costs a little gas (test AVAX on Fuji); reading is free.
    function setGreeting(string calldata newGreeting) external {
        greeting = newGreeting;
        lastUpdater = msg.sender;
        emit GreetingChanged(msg.sender, newGreeting);
    }
}
