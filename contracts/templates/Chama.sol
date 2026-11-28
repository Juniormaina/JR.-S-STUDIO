// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/// @title Chama
/// @notice A rotating savings group (merry-go-round). Every member pays the same amount each round.
///         When everyone has paid, the whole pot becomes available to that round's recipient, and
///         the next round starts. Members are fixed when the contract is deployed.
contract Chama {
    address[] private _members;
    mapping(address => bool) public isMember;
    uint256 public immutable contribution;
    /// Index of the member who receives the pot this round.
    uint256 public round;
    uint256 public paidThisRound;
    mapping(uint256 => mapping(address => bool)) public hasPaid;
    /// Pots waiting to be collected (pull payments, so one bad address cannot block the group).
    mapping(address => uint256) public pending;

    event Contributed(uint256 indexed round, address indexed member);
    event RoundCompleted(uint256 indexed round, address indexed recipient, uint256 pot);
    event Withdrawn(address indexed member, uint256 amount);

    error InvalidSetup();
    error NotMember();
    error WrongAmount();
    error AlreadyPaid();
    error Finished();
    error NothingToWithdraw();
    error TransferFailed();

    /// @param members_ everyone in the group, in the order they will receive the pot
    /// @param contributionWei amount each member pays per round, in wei (1 AVAX = 1e18 wei)
    constructor(address[] memory members_, uint256 contributionWei) {
        if (members_.length < 2 || contributionWei == 0) revert InvalidSetup();
        for (uint256 i = 0; i < members_.length; i++) {
            address m = members_[i];
            if (m == address(0) || isMember[m]) revert InvalidSetup();
            isMember[m] = true;
            _members.push(m);
        }
        contribution = contributionWei;
    }

    function members() external view returns (address[] memory) {
        return _members;
    }

    function memberCount() external view returns (uint256) {
        return _members.length;
    }

    function isFinished() public view returns (bool) {
        return round >= _members.length;
    }

    function currentRecipient() external view returns (address) {
        if (isFinished()) revert Finished();
        return _members[round];
    }

    function contribute() external payable {
        if (isFinished()) revert Finished();
        if (!isMember[msg.sender]) revert NotMember();
        if (msg.value != contribution) revert WrongAmount();
        if (hasPaid[round][msg.sender]) revert AlreadyPaid();

        hasPaid[round][msg.sender] = true;
        paidThisRound += 1;
        emit Contributed(round, msg.sender);

        if (paidThisRound == _members.length) {
            address recipient = _members[round];
            uint256 pot = contribution * _members.length;
            pending[recipient] += pot;
            emit RoundCompleted(round, recipient, pot);
            round += 1;
            paidThisRound = 0;
        }
    }

    function withdraw() external {
        uint256 amount = pending[msg.sender];
        if (amount == 0) revert NothingToWithdraw();
        pending[msg.sender] = 0;
        emit Withdrawn(msg.sender, amount);
        (bool ok, ) = msg.sender.call{value: amount}("");
        if (!ok) revert TransferFailed();
    }
}
