
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @title EchoChain
/// @notice Stores student feedback that nobody, not even an admin, can edit or delete.

contract EchoChain {
    enum Status {
        Submitted,
        Reviewed
    }

    struct Feedback {
        uint256 id;
        address submitter;   // wallet address; no real names collected
        string category;
        string content;      // the feedback text
        bytes32 contentHash; // keccak256(content), used for verification
        uint256 timestamp;
        Status status;
    }

    // e.g. "Facilities", "Academics", "Events"

    /// @notice Longest allowed feedback, in bytes (a plain English character is 1 byte).
    uint256 public constant MAX_CONTENT_LENGTH = 500;

    // deployer (admin)
    address public owner;

    mapping(address => bool) public reviewers; // Student Council / admins
    Feedback[] private feedbacks;

    // a feedback's id is its index here
    event FeedbackSubmitted(
        uint256 indexed id,
        address indexed submitter,
        string category,
        uint256 timestamp
    );

    event FeedbackReviewed(uint256 indexed id, address indexed reviewer);
    event ReviewerUpdated(address indexed account, bool isReviewer);

    error NotOwner();
    error NotReviewer();
    error EmptyCategory();
    error EmptyContent();
    error ContentTooLong();
    error InvalidId();
    error AlreadyReviewed();

    /// @dev Only the owner may call a function that has this modifier.
    modifier onlyOwner() {
        if (msg.sender != owner) revert NotOwner();
        _;
    }

    /// @dev Only a reviewer may call a function that has this modifier.
    modifier onlyReviewer() {
        if (!reviewers[msg.sender]) revert NotReviewer();
        _;
    }

    /// @dev The id must belong to an existing feedback.
    modifier validId(uint256 id) {
        if (id >= feedbacks.length) revert InvalidId();
        _;
    }

    /// @notice Makes the deployer the owner and the first reviewer.
    constructor() {
        owner = msg.sender;
        reviewers[msg.sender] = true;
        emit ReviewerUpdated(msg.sender, true);
    }

    /// @notice Saves a new feedback on-chain. Anyone can call this.
    /// @return id The id of the new feedback (the first one is 0).
    function submitFeedback(
        string calldata category,
        string calldata content
    ) external returns (uint256 id) {
        if (bytes(category).length == 0) revert EmptyCategory();
        if (bytes(content).length == 0) revert EmptyContent();
        if (bytes(content).length > MAX_CONTENT_LENGTH) revert ContentTooLong();

        id = feedbacks.length;

        feedbacks.push(
            Feedback({
                id: id,
                submitter: msg.sender,
                category: category,
                content: content,
                contentHash: keccak256(bytes(content)),
                timestamp: block.timestamp,
                status: Status.Submitted
            })
        );

        emit FeedbackSubmitted(id, msg.sender, category, block.timestamp);
    }
    
}
