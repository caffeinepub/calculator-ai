import List "mo:core/List";
import Runtime "mo:core/Runtime";
import Text "mo:core/Text";

actor {
  let history = List.empty<(Text, Text)>();

  public query ({ caller }) func getHistory() : async [(Text, Text)] {
    history.toArray();
  };

  public shared ({ caller }) func saveCalculation(expression : Text, result : Text) : async () {
    history.add((expression, result));
  };

  public shared ({ caller }) func clearHistory() : async () {
    history.clear();
  };

  public shared ({ caller }) func evaluateExpression(_expression : Text) : async Text {
    Runtime.trap("AI assistant not implemented. Please run the calculation locally and send result to backend for storage.");
  };

  public shared ({ caller }) func askMathAssistant(_question : Text) : async Text {
    Runtime.trap("AI assistant not implemented. Please ask math assistant locally or via a third-party API.");
  };
};
